import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { AuthPayload } from '../auth/auth.types';
import { parseIsoUtc } from '../common/iso-utc';
import { Category } from '../catalog/entities/category.entity';
import { SubCategory } from '../catalog/entities/subcategory.entity';
import { ProductDto } from './dto/product.dto';
import { Product } from './entities/product.entity';
import { ProductResponse, toProductResponse } from './product.mapper';

const PG_UNIQUE_VIOLATION = '23505';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly products: Repository<Product>,
    @InjectRepository(Category)
    private readonly categories: Repository<Category>,
    @InjectRepository(SubCategory)
    private readonly subCategories: Repository<SubCategory>,
  ) {}

  async findAll(): Promise<ProductResponse[]> {
    const rows = await this.products.find({
      relations: { subCategory: true },
      order: { id: 'ASC' },
    });
    return rows.map(toProductResponse);
  }

  async findOne(id: number): Promise<ProductResponse> {
    return toProductResponse(await this.getOrFail(id));
  }

  async create(dto: ProductDto, user: AuthPayload): Promise<ProductResponse> {
    const subCategoryCode = await this.resolveSubCategory(dto);
    await this.assertUpcFree(dto.upcCode);

    const now = new Date();
    const product = this.products.create({
      upcCode: dto.upcCode,
      upcDescription: dto.upcDescription ?? '',
      subCategoryCode,
      dateAdded: this.date(dto.dateAdded) ?? now,
      updatedDate: this.date(dto.updatedDate) ?? now,
      addedBy: dto.addedBy ?? user.username,
      modifiedBy: dto.modifiedBy ?? user.username,
    });
    const saved = await this.save(product);
    return this.findOne(saved.id);
  }

  async update(
    id: number,
    dto: ProductDto,
    user: AuthPayload,
  ): Promise<ProductResponse> {
    const current = await this.getOrFail(id);
    const subCategoryCode = await this.resolveSubCategory(dto);
    await this.assertUpcFree(dto.upcCode, id);

    current.upcCode = dto.upcCode;
    current.upcDescription = dto.upcDescription ?? current.upcDescription;
    current.subCategoryCode = subCategoryCode;
    current.subCategory = undefined; // evita que la relación cargada pise la FK nueva
    current.dateAdded = this.date(dto.dateAdded) ?? current.dateAdded;
    current.addedBy = dto.addedBy ?? current.addedBy;
    current.updatedDate = this.date(dto.updatedDate) ?? new Date();
    current.modifiedBy = dto.modifiedBy ?? user.username;
    await this.save(current);
    return this.findOne(id);
  }

  async remove(id: number): Promise<{ id: number; deleted: true }> {
    const result = await this.products.delete({ id });
    if (!result.affected) throw this.notFound(id);
    return { id, deleted: true };
  }

  private async getOrFail(id: number): Promise<Product> {
    const product = await this.products.findOne({
      where: { id },
      relations: { subCategory: true },
    });
    if (!product) throw this.notFound(id);
    return product;
  }

  private notFound(id: number): NotFoundException {
    return new NotFoundException(`El producto con id ${id} no existe`);
  }

  private date(value?: string): Date | undefined {
    return value ? (parseIsoUtc(value) ?? undefined) : undefined;
  }

  /** La categoría y la subcategoría deben existir y la subcategoría debe pertenecer a la categoría. */
  private async resolveSubCategory(dto: ProductDto): Promise<string> {
    const categoryCode = dto.categoryCode.trim().toUpperCase();
    const subCategoryCode = dto.subCategoryCode.trim().toUpperCase();

    if (!(await this.categories.existsBy({ code: categoryCode }))) {
      throw new BadRequestException(`La categoría ${categoryCode} no existe`);
    }
    const sub = await this.subCategories.findOneBy({ code: subCategoryCode });
    if (!sub)
      throw new BadRequestException(
        `La subcategoría ${subCategoryCode} no existe`,
      );
    if (sub.categoryCode !== categoryCode) {
      throw new BadRequestException(
        `La subcategoría ${subCategoryCode} no pertenece a la categoría ${categoryCode}`,
      );
    }
    return subCategoryCode;
  }

  private async assertUpcFree(
    upcCode: string,
    exceptId?: number,
  ): Promise<void> {
    const found = await this.products.findOne({
      where: { upcCode },
      select: { id: true },
    });
    if (found && found.id !== exceptId) {
      throw new ConflictException(
        `El UpcCode ${upcCode} ya existe (producto id ${found.id})`,
      );
    }
  }

  /** Última barrera ante una carrera entre dos peticiones: el UNIQUE de la BD. */
  private async save(product: Product): Promise<Product> {
    try {
      return await this.products.save(product);
    } catch (err) {
      const code = (
        err as QueryFailedError & { driverError?: { code?: string } }
      ).driverError?.code;
      if (err instanceof QueryFailedError && code === PG_UNIQUE_VIOLATION) {
        throw new ConflictException(`El UpcCode ${product.upcCode} ya existe`);
      }
      throw err;
    }
  }
}
