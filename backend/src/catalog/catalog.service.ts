import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { SubCategory } from './entities/subcategory.entity';

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(Category)
    private readonly categories: Repository<Category>,
    @InjectRepository(SubCategory)
    private readonly subCategories: Repository<SubCategory>,
  ) {}

  findCategories(): Promise<Category[]> {
    return this.categories.find({ order: { code: 'ASC' } });
  }

  async findSubCategories(categoryCode: string): Promise<SubCategory[]> {
    const code = categoryCode.trim().toUpperCase();
    if (!(await this.categories.existsBy({ code }))) {
      throw new NotFoundException(`La categoría ${code} no existe`);
    }
    return this.subCategories.find({
      where: { categoryCode: code },
      order: { code: 'ASC' },
    });
  }
}
