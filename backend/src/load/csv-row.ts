import { parse } from 'csv-parse/sync';

export const CSV_HEADER = [
  'Id',
  'UpcDescription',
  'UpcCode',
  'CategoryCode',
  'SubCategoryCode',
  'DateAdded',
  'UpdatedDate',
  'AddedBy',
  'ModifiedBy',
] as const;

export interface CsvLine {
  /** Línea del archivo (1 = encabezado). */
  line: number;
  cells: string[];
}

export interface ValidRow {
  sourceId: string;
  upcCode: string;
  upcDescription: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: Date;
  updatedDate: Date;
  addedBy: string | null;
  modifiedBy: string | null;
}

export type RowOutcome =
  | { ok: true; row: ValidRow; warnings: string[] }
  | { ok: false; reason: string };

const UPC_RE = /^\d{12}$/;
const ISO_UTC_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

/** Lee el CSV tolerando columnas de más/menos (se rechazan después, fila a fila). */
export function parseCsv(content: string): CsvLine[] {
  const records = parse(content, {
    bom: true,
    relax_column_count: true,
    skip_empty_lines: true,
    info: true,
  }) as unknown as { record: string[]; info: { lines: number } }[];
  const [header, ...rest] = records;
  if (!header || CSV_HEADER.some((h, i) => header.record[i]?.trim() !== h)) {
    throw new Error(`Encabezado del CSV inesperado: ${header?.record.join(',') ?? '(vacío)'}`);
  }
  return rest.map((r) => ({ line: r.info.lines, cells: r.record }));
}

/** Fecha ISO 8601 UTC estricta (YYYY-MM-DDTHH:mm:ssZ) y existente en el calendario. */
export function parseIsoUtc(value: string): Date | null {
  if (!ISO_UTC_RE.test(value)) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 19) + 'Z' === value ? d : null;
}

export function validateRow(cells: string[]): RowOutcome {
  if (cells.length !== CSV_HEADER.length) {
    return {
      ok: false,
      reason: `Fila mal formada: ${cells.length} columnas, se esperaban ${CSV_HEADER.length}`,
    };
  }
  const [id, desc, upcRaw, catRaw, subRaw, addedRaw, updatedRaw, addedBy, modifiedBy] = cells.map(
    (c) => c.trim(),
  );

  if (!UPC_RE.test(upcRaw)) {
    return { ok: false, reason: `UpcCode inválido "${upcRaw}": debe tener exactamente 12 dígitos` };
  }
  const categoryCode = catRaw.toUpperCase();
  const subCategoryCode = subRaw.toUpperCase();
  if (!categoryCode) return { ok: false, reason: 'CategoryCode obligatorio' };
  if (!subCategoryCode) return { ok: false, reason: 'SubCategoryCode obligatorio' };
  if (!subCategoryCode.startsWith(`${categoryCode}-`)) {
    return {
      ok: false,
      reason: `La SubCategoría ${subCategoryCode} no pertenece a la Categoría ${categoryCode}`,
    };
  }
  const dateAdded = parseIsoUtc(addedRaw);
  if (!dateAdded) return { ok: false, reason: `DateAdded inválida "${addedRaw}"` };
  const updatedDate = parseIsoUtc(updatedRaw);
  if (!updatedDate) return { ok: false, reason: `UpdatedDate inválida "${updatedRaw}"` };

  const warnings: string[] = [];
  if (!desc) warnings.push('UpcDescription vacía');
  if (updatedDate < dateAdded) warnings.push('UpdatedDate es anterior a DateAdded');

  return {
    ok: true,
    warnings,
    row: {
      sourceId: id,
      upcCode: upcRaw,
      upcDescription: desc,
      categoryCode,
      subCategoryCode,
      dateAdded,
      updatedDate,
      addedBy: addedBy || null,
      modifiedBy: modifiedBy || null,
    },
  };
}

/** Misma información de negocio: sirve para distinguir fila repetida de UPC en conflicto. */
export function sameProduct(a: ValidRow, b: ValidRow): boolean {
  return (
    a.upcDescription === b.upcDescription &&
    a.subCategoryCode === b.subCategoryCode &&
    a.dateAdded.getTime() === b.dateAdded.getTime() &&
    a.updatedDate.getTime() === b.updatedDate.getTime() &&
    a.addedBy === b.addedBy &&
    a.modifiedBy === b.modifiedBy
  );
}
