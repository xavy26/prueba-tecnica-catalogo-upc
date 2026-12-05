import { Controller, Get, Param } from '@nestjs/common';
import { Auth } from '../auth/auth.decorator';
import { CatalogService } from './catalog.service';

/** Solo lectura, para llenar las listas del formulario. Admin y manager. */
@Controller('categories')
@Auth()
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get()
  async categories() {
    const rows = await this.catalog.findCategories();
    return rows.map(({ code, name }) => ({ code, name }));
  }

  @Get(':categoryCode/subcategories')
  async subCategories(@Param('categoryCode') categoryCode: string) {
    const rows = await this.catalog.findSubCategories(categoryCode);
    return rows.map(({ code, name, categoryCode: category }) => ({
      code,
      name,
      categoryCode: category,
    }));
  }
}
