import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Auth } from '../auth/auth.decorator';
import {
  ApiNotFound,
  ApiServerError,
  ApiUnauthorized,
  BASE_URL,
  SECRET_PLACEHOLDER,
  SECURITY_PRIVATE,
  curl,
} from '../docs/api-docs';
import { CatalogService } from './catalog.service';
import {
  CategoryResponseDto,
  SubCategoryResponseDto,
} from './dto/catalog-response.dto';

/** Solo lectura, para llenar las listas del formulario. Admin y manager. */
@ApiTags('Catalog')
@Controller('categories')
@Auth()
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @ApiOperation({
    operationId: 'listCategories',
    summary: 'Listar las categorías',
    description: [
      'Devuelve todas las categorías del catálogo, ordenadas por código. Sirve para llenar la primera lista del formulario de productos.',
      '',
      '- **Acceso:** privado. Roles `admin` y `manager`.',
      '- **Credenciales:** `Authorization: Bearer <token>` y `X-Jwt-Secret`.',
      '',
      curl(
        `curl '${BASE_URL}/categories' \\\n  -H 'X-Jwt-Secret: ${SECRET_PLACEHOLDER}' \\\n  -H 'Authorization: Bearer $TOKEN'`,
      ),
    ].join('\n'),
    security: SECURITY_PRIVATE,
  })
  @ApiOkResponse({
    description:
      'Lista de categorías, ordenada por `code`. Puede ir vacía si aún no se cargó el CSV.',
    type: [CategoryResponseDto],
    examples: {
      categories: {
        summary: 'Categorías del CSV',
        value: [
          { code: 'BEB', name: 'BEB' },
          { code: 'LAC', name: 'LAC' },
          { code: 'LIM', name: 'LIM' },
          { code: 'PAN', name: 'PAN' },
          { code: 'SNK', name: 'SNK' },
        ],
      },
      empty: { summary: 'Sin carga inicial', value: [] },
    },
  })
  @ApiUnauthorized()
  @ApiServerError('Error inesperado, por ejemplo la base de datos no responde.')
  @Get()
  async categories() {
    const rows = await this.catalog.findCategories();
    return rows.map(({ code, name }) => ({ code, name }));
  }

  @ApiOperation({
    operationId: 'listSubCategories',
    summary: 'Listar las subcategorías de una categoría',
    description: [
      'Devuelve las subcategorías que pertenecen a la categoría indicada, ordenadas por código. Sirve para la segunda lista, dependiente de la primera (HU-E3).',
      '',
      '- **Acceso:** privado. Roles `admin` y `manager`.',
      '- **Credenciales:** `Authorization: Bearer <token>` y `X-Jwt-Secret`.',
      '- El código de la categoría se recorta y se pasa a mayúsculas: `lac` equivale a `LAC`.',
      '',
      curl(
        `curl '${BASE_URL}/categories/LAC/subcategories' \\\n  -H 'X-Jwt-Secret: ${SECRET_PLACEHOLDER}' \\\n  -H 'Authorization: Bearer $TOKEN'`,
      ),
    ].join('\n'),
    security: SECURITY_PRIVATE,
  })
  @ApiParam({
    name: 'categoryCode',
    description: 'Código de la categoría. Consulta `GET /categories`.',
    example: 'LAC',
  })
  @ApiOkResponse({
    description: 'Subcategorías de la categoría, ordenadas por `code`.',
    type: [SubCategoryResponseDto],
    examples: {
      lac: {
        summary: 'Subcategorías de LAC',
        value: [
          { code: 'LAC-LEC', name: 'LAC-LEC', categoryCode: 'LAC' },
          { code: 'LAC-QUE', name: 'LAC-QUE', categoryCode: 'LAC' },
          { code: 'LAC-YOG', name: 'LAC-YOG', categoryCode: 'LAC' },
        ],
      },
    },
  })
  @ApiUnauthorized()
  @ApiNotFound('La categoría no existe.', 'La categoría ZZZ no existe')
  @ApiServerError('Error inesperado, por ejemplo la base de datos no responde.')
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
