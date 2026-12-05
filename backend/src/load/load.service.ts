import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDataSource } from '@nestjs/typeorm';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DataSource, EntityManager } from 'typeorm';
import { Category } from '../catalog/entities/category.entity';
import { SubCategory } from '../catalog/entities/subcategory.entity';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/user.entity';
import { SEED_USERS } from '../users/seed-users';
import {
  CSV_HEADER,
  parseCsv,
  sameProduct,
  validateRow,
  ValidRow,
} from './csv-row';
import { ImportRow, ImportStatus } from './import-row.entity';

export interface LoadSummary {
  totalRows: number;
  /** Filas válidas (incluye las que traen aviso). */
  loaded: number;
  /** Productos insertados en ESTA ejecución (0 al repetir la carga). */
  newlyInserted: number;
  duplicates: number;
  rejected: number;
  warnings: number;
  /** Totales actuales en la base de datos. */
  totals: {
    categories: number;
    subCategories: number;
    products: number;
    users: number;
  };
  rejections: { line: number; reason: string }[];
  warningDetails: { line: number; reason: string }[];
}

@Injectable()
export class LoadService {
  private readonly logger = new Logger(LoadService.name);

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly config: ConfigService,
  ) {}

  /** Candidatos: CSV_PATH, ../data (desde backend/) o ./data (desde la raíz). */
  private csvPath(): string {
    const candidates = [
      this.config.get<string>('CSV_PATH'),
      resolve(process.cwd(), '../data/productos.csv'),
      resolve(process.cwd(), 'data/productos.csv'),
    ].filter((p): p is string => !!p);
    const found = candidates.find((p) => existsSync(p));
    if (!found) {
      throw new InternalServerErrorException(
        `No se encontró productos.csv. Se buscó en: ${candidates.join(', ')}`,
      );
    }
    return found;
  }

  async run(): Promise<LoadSummary> {
    const path = this.csvPath();
    this.logger.log(`Cargando ${path}`);
    const lines = parseCsv(readFileSync(path, 'utf8'));

    const summary = await this.dataSource.transaction((em) =>
      this.load(em, lines),
    );
    this.logger.log(
      `Carga terminada: ${summary.loaded} válidas, ${summary.duplicates} repetidas, ` +
        `${summary.rejected} rechazadas, ${summary.newlyInserted} nuevas`,
    );
    return summary;
  }

  private async load(
    em: EntityManager,
    lines: { line: number; cells: string[] }[],
  ): Promise<LoadSummary> {
    await em.query('DELETE FROM import_rows');

    const firstByUpc = new Map<string, { row: ValidRow; line: number }>();
    const audit: Partial<ImportRow>[] = [];
    const rejections: LoadSummary['rejections'] = [];
    const warningDetails: LoadSummary['warningDetails'] = [];
    let newlyInserted = 0;
    let loaded = 0;
    let duplicates = 0;

    const record = (
      line: number,
      cells: string[],
      status: ImportStatus,
      reason: string | null,
      productId: number | null = null,
    ) => {
      const raw =
        cells.length === CSV_HEADER.length
          ? Object.fromEntries(CSV_HEADER.map((h, i) => [h, cells[i]]))
          : { cells };
      audit.push({
        lineNumber: line,
        sourceId: cells[0]?.trim() || null,
        raw,
        status,
        reason,
        productId,
      });
    };

    for (const { line, cells } of lines) {
      const outcome = validateRow(cells);
      if (!outcome.ok) {
        rejections.push({ line, reason: outcome.reason });
        record(line, cells, 'rejected', outcome.reason);
        continue;
      }
      const { row, warnings } = outcome;

      const previous = firstByUpc.get(row.upcCode);
      if (previous) {
        if (sameProduct(previous.row, row)) {
          duplicates++;
          record(
            line,
            cells,
            'duplicate',
            `Fila repetida de la línea ${previous.line}`,
          );
        } else {
          const reason = `UpcCode ${row.upcCode} duplicado: ya lo usa la línea ${previous.line}`;
          rejections.push({ line, reason });
          record(line, cells, 'rejected', reason);
        }
        continue;
      }

      const existingSub = await em.findOneBy(SubCategory, {
        code: row.subCategoryCode,
      });
      if (existingSub && existingSub.categoryCode !== row.categoryCode) {
        const reason = `La SubCategoría ${row.subCategoryCode} ya pertenece a ${existingSub.categoryCode}`;
        rejections.push({ line, reason });
        record(line, cells, 'rejected', reason);
        continue;
      }

      await em
        .createQueryBuilder()
        .insert()
        .into(Category)
        .values({ code: row.categoryCode, name: row.categoryCode })
        .orIgnore()
        .execute();
      await em
        .createQueryBuilder()
        .insert()
        .into(SubCategory)
        .values({
          code: row.subCategoryCode,
          name: row.subCategoryCode,
          categoryCode: row.categoryCode,
        })
        .orIgnore()
        .execute();

      // Se consulta antes de insertar: ON CONFLICT DO NOTHING también consume un valor de la
      // secuencia, y cada recarga dejaría huecos en los id.
      let productId: number;
      const existing = await em.findOneBy(Product, { upcCode: row.upcCode });
      if (existing) {
        // Ya existía de una ejecución anterior: no se duplica ni se pisan ediciones.
        productId = existing.id;
      } else {
        const inserted = await em
          .createQueryBuilder()
          .insert()
          .into(Product)
          .values({
            upcCode: row.upcCode,
            upcDescription: row.upcDescription,
            subCategoryCode: row.subCategoryCode,
            dateAdded: row.dateAdded,
            updatedDate: row.updatedDate,
            addedBy: row.addedBy,
            modifiedBy: row.modifiedBy,
          })
          .returning('id')
          .execute();
        productId = (inserted.raw as { id: number }[])[0].id;
        newlyInserted++;
      }

      firstByUpc.set(row.upcCode, { row, line });
      loaded++;
      if (warnings.length) {
        const reason = warnings.join('; ');
        warningDetails.push({ line, reason });
        record(line, cells, 'warning', reason, productId);
      } else {
        record(line, cells, 'loaded', null, productId);
      }
    }

    await em.save(ImportRow, audit as ImportRow[], { chunk: 50 });
    await this.seedUsers(em);

    const count = (table: string) =>
      em
        .query<{ n: number }[]>(`SELECT count(*)::int AS n FROM ${table}`)
        .then((rows) => rows[0].n);
    return {
      totalRows: lines.length,
      loaded,
      newlyInserted,
      duplicates,
      rejected: rejections.length,
      warnings: warningDetails.length,
      totals: {
        categories: await count('categories'),
        subCategories: await count('subcategories'),
        products: await count('products'),
        users: await count('users'),
      },
      rejections,
      warningDetails,
    };
  }

  private async seedUsers(em: EntityManager): Promise<void> {
    await em
      .createQueryBuilder()
      .insert()
      .into(User)
      .values(SEED_USERS)
      .orUpdate(['password', 'role'], ['username'])
      .execute();
  }
}
