import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { Auth } from '../auth/auth.decorator';
import type { AuthPayload } from '../auth/auth.types';
import { CurrentUser } from '../auth/current-user.decorator';
import { ProductDto } from './dto/product.dto';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  // Consulta: admin y manager (token en Authorization: Bearer).
  @Get()
  @Auth()
  findAll() {
    return this.products.findAll();
  }

  @Get(':id')
  @Auth()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.products.findOne(id);
  }

  // Escritura: solo admin (token en body.token). Manager → 403.
  @Post()
  @Auth('admin')
  create(@Body() dto: ProductDto, @CurrentUser() user: AuthPayload) {
    return this.products.create(dto, user);
  }

  @Put(':id')
  @Auth('admin')
  replace(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ProductDto,
    @CurrentUser() user: AuthPayload,
  ) {
    return this.products.update(id, dto, user);
  }

  @Patch(':id')
  @Auth('admin')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ProductDto,
    @CurrentUser() user: AuthPayload,
  ) {
    return this.products.update(id, dto, user);
  }

  /**
   * Eliminación por GET: así lo pide el PDF (enlace de la tabla). Un GET que modifica datos es
   * inseguro (CSRF, prefetch): se documenta y se ofrece además DELETE /products/:id.
   * Un GET no tiene body, así que aquí el token viaja en Authorization: Bearer.
   */
  @Get(':id/delete')
  @Auth('admin')
  removeViaGet(@Param('id', ParseIntPipe) id: number) {
    return this.products.remove(id);
  }

  @Delete(':id')
  @Auth('admin')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.products.remove(id);
  }
}
