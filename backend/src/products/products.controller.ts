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
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Auth } from '../auth/auth.decorator';
import type { AuthPayload } from '../auth/auth.types';
import { CurrentUser } from '../auth/current-user.decorator';
import {
  ApiBadRequestMixed,
  ApiConflict,
  ApiForbiddenForManager,
  ApiInvalidId,
  ApiNotFound,
  ApiServerError,
  ApiUnauthorized,
  BASE_URL,
  SECRET_PLACEHOLDER,
  SECURITY_PRIVATE,
  curl,
} from '../docs/api-docs';
import {
  EXAMPLE_CREATED_PRODUCT,
  EXAMPLE_PRODUCT,
  EXAMPLE_UPDATED_PRODUCT,
} from '../docs/examples';
import { ProductDto } from './dto/product.dto';
import {
  DeleteProductResponseDto,
  ProductResponseDto,
} from './dto/product-response.dto';
import { ProductsService } from './products.service';

const AUTH_HEADERS = `-H 'X-Jwt-Secret: ${SECRET_PLACEHOLDER}' \\\n  -H 'Authorization: Bearer $TOKEN'`;
const JSON_HEADER = `-H 'Content-Type: application/json'`;
const NEW_PRODUCT = `{
    "upcCode": "123456789012",
    "upcDescription": "Leche entera 1L",
    "categoryCode": "LAC",
    "subCategoryCode": "LAC-LEC"
  }`;

const ID_PARAM = {
  name: 'id',
  description:
    'Identificador numérico del producto (`id` de la respuesta de `GET /products`).',
  type: Number,
  example: 1,
} as const;

const WRITE_ACCESS = [
  '- **Acceso:** privado. Solo el rol `admin`; el rol `manager` recibe `403`.',
  '- **Credenciales:** `X-Jwt-Secret` y el token en `Authorization: Bearer <token>` o, alternativamente, en el campo `token` del body.',
];

const DELETE_ACCESS = [
  '- **Acceso:** privado. Solo el rol `admin`; el rol `manager` recibe `403`.',
  '- **Credenciales:** `X-Jwt-Secret` y `Authorization: Bearer <token>`. Esta operación no tiene body, así que el token no puede ir ahí.',
];

const BODY_RULES = [
  '- **Obligatorios:** `upcCode`, `categoryCode` y `subCategoryCode`, tanto al crear como al editar.',
  '- **Reglas:** `upcCode` de exactamente 12 dígitos y único; la categoría y la subcategoría deben existir y la subcategoría debe pertenecer a la categoría; las fechas, en ISO 8601 UTC (`YYYY-MM-DDTHH:mm:ssZ`).',
  '- Los campos que no estén en el modelo se descartan en silencio (no producen error).',
];

const BODY_EXAMPLES = {
  minimal: {
    summary: 'Mínimo: solo los tres campos obligatorios',
    value: {
      upcCode: '123456789012',
      categoryCode: 'LAC',
      subCategoryCode: 'LAC-LEC',
    },
  },
  full: {
    summary: 'Completo, con descripción y auditoría',
    value: {
      upcCode: '123456789012',
      upcDescription: 'Leche entera 1L',
      categoryCode: 'LAC',
      subCategoryCode: 'LAC-LEC',
      dateAdded: '2026-12-06T00:35:08Z',
      updatedDate: '2026-12-06T00:35:08Z',
      addedBy: 'admin@prueba.local',
      modifiedBy: 'admin@prueba.local',
    },
  },
  tokenInBody: {
    summary: 'Con el token en el body (sin Authorization)',
    value: {
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      upcCode: '123456789012',
      upcDescription: 'Leche entera 1L',
      categoryCode: 'LAC',
      subCategoryCode: 'LAC-LEC',
    },
  },
};

const VALIDATION_EXAMPLES = {
  missingFields: {
    summary: 'Faltan campos obligatorios',
    value: {
      statusCode: 400,
      message: [
        'upcCode es obligatorio',
        'categoryCode es obligatorio',
        'subCategoryCode es obligatorio',
      ],
      error: 'Bad Request',
    },
  },
  invalidUpc: {
    summary: 'UPC sin 12 dígitos',
    value: {
      statusCode: 400,
      message: ['upcCode debe tener exactamente 12 dígitos'],
      error: 'Bad Request',
    },
  },
  invalidDate: {
    summary: 'Fecha fuera de ISO 8601 UTC',
    value: {
      statusCode: 400,
      message: [
        'dateAdded debe tener formato ISO 8601 UTC (YYYY-MM-DDTHH:mm:ssZ) y ser una fecha válida',
      ],
      error: 'Bad Request',
    },
  },
  unknownCategory: {
    summary: 'La categoría no existe',
    value: {
      statusCode: 400,
      message: 'La categoría ZZZ no existe',
      error: 'Bad Request',
    },
  },
  unknownSubCategory: {
    summary: 'La subcategoría no existe',
    value: {
      statusCode: 400,
      message: 'La subcategoría CAR-RES no existe',
      error: 'Bad Request',
    },
  },
  mismatchedSubCategory: {
    summary: 'La subcategoría pertenece a otra categoría',
    value: {
      statusCode: 400,
      message: 'La subcategoría BEB-ENE no pertenece a la categoría LAC',
      error: 'Bad Request',
    },
  },
};

const VALIDATION_DESCRIPTION =
  'El cuerpo no cumple las validaciones (lista de mensajes) o la categoría o subcategoría no son coherentes (texto).';

const UPC_CONFLICT = {
  upcTaken: {
    summary: 'Otro producto ya usa ese UPC',
    value: {
      statusCode: 409,
      message: 'El UpcCode 795106933306 ya existe (producto id 1)',
      error: 'Conflict',
    },
  },
  race: {
    summary: 'Carrera entre dos peticiones (lo detecta el UNIQUE de la BD)',
    value: {
      statusCode: 409,
      message: 'El UpcCode 795106933306 ya existe',
      error: 'Conflict',
    },
  },
};

const SERVER_ERROR =
  'Error inesperado, por ejemplo la base de datos no responde.';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  // Consulta: admin y manager (token en Authorization: Bearer).
  @ApiOperation({
    operationId: 'listProducts',
    summary: 'Listar todos los productos',
    description: [
      'Devuelve el catálogo completo, ordenado por `id`. No hay paginación, filtros ni orden configurable: el front filtra y pagina en el cliente.',
      '',
      '- **Acceso:** privado. Roles `admin` y `manager`.',
      '- **Credenciales:** `Authorization: Bearer <token>` y `X-Jwt-Secret`.',
      '- Las fechas van en ISO 8601 UTC y el UPC siempre con 12 dígitos.',
      '',
      curl(`curl '${BASE_URL}/products' \\\n  ${AUTH_HEADERS}`),
    ].join('\n'),
    security: SECURITY_PRIVATE,
  })
  @ApiOkResponse({
    description: 'Todos los productos. Vacío si aún no se cargó el CSV.',
    type: [ProductResponseDto],
    examples: {
      products: { summary: 'Catálogo cargado', value: [EXAMPLE_PRODUCT] },
      empty: { summary: 'Sin carga inicial', value: [] },
    },
  })
  @ApiUnauthorized()
  @ApiServerError(SERVER_ERROR)
  @Get()
  @Auth()
  findAll() {
    return this.products.findAll();
  }

  @ApiOperation({
    operationId: 'getProduct',
    summary: 'Consultar un producto por id',
    description: [
      'Devuelve un producto con su categoría y sus datos de auditoría.',
      '',
      '- **Acceso:** privado. Roles `admin` y `manager`.',
      '- **Credenciales:** `Authorization: Bearer <token>` y `X-Jwt-Secret`.',
      '',
      curl(`curl '${BASE_URL}/products/1' \\\n  ${AUTH_HEADERS}`),
    ].join('\n'),
    security: SECURITY_PRIVATE,
  })
  @ApiParam(ID_PARAM)
  @ApiOkResponse({
    description: 'El producto solicitado.',
    type: ProductResponseDto,
    examples: { product: { summary: 'Producto 1', value: EXAMPLE_PRODUCT } },
  })
  @ApiInvalidId()
  @ApiUnauthorized()
  @ApiNotFound(
    'No existe un producto con ese id.',
    'El producto con id 99999 no existe',
  )
  @ApiServerError(SERVER_ERROR)
  @Get(':id')
  @Auth()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.products.findOne(id);
  }

  // Escritura: solo admin (token en body.token). Manager → 403.
  @ApiOperation({
    operationId: 'createProduct',
    summary: 'Crear un producto',
    description: [
      'Da de alta un producto. Si se omiten las fechas se usa el momento actual y, si se omiten `addedBy` y `modifiedBy`, el `username` del token. Responde `201` con el producto creado.',
      '',
      ...WRITE_ACCESS,
      ...BODY_RULES,
      '',
      curl(
        `curl -X POST '${BASE_URL}/products' \\\n  ${AUTH_HEADERS} \\\n  ${JSON_HEADER} \\\n  -d '${NEW_PRODUCT}'`,
      ),
    ].join('\n'),
    security: SECURITY_PRIVATE,
  })
  @ApiBody({ type: ProductDto, examples: BODY_EXAMPLES })
  @ApiCreatedResponse({
    description: 'Producto creado.',
    type: ProductResponseDto,
    examples: {
      created: { summary: 'Producto creado', value: EXAMPLE_CREATED_PRODUCT },
    },
  })
  @ApiBadRequestMixed(VALIDATION_DESCRIPTION, VALIDATION_EXAMPLES)
  @ApiUnauthorized()
  @ApiForbiddenForManager()
  @ApiConflict('Ya existe un producto con ese UPC.', UPC_CONFLICT)
  @ApiServerError(SERVER_ERROR)
  @Post()
  @Auth('admin')
  create(@Body() dto: ProductDto, @CurrentUser() user: AuthPayload) {
    return this.products.create(dto, user);
  }

  @ApiOperation({
    operationId: 'replaceProduct',
    summary: 'Editar un producto (PUT)',
    description: [
      'Edita un producto existente. Hace lo mismo que `PATCH /products/{id}`: ambos exigen los tres campos obligatorios y conservan los datos opcionales que no se envíen. Se actualiza `updatedDate` (si no llega) y `modifiedBy`.',
      '',
      ...WRITE_ACCESS,
      ...BODY_RULES,
      '',
      curl(
        `curl -X PUT '${BASE_URL}/products/110' \\\n  ${AUTH_HEADERS} \\\n  ${JSON_HEADER} \\\n  -d '${NEW_PRODUCT}'`,
      ),
    ].join('\n'),
    security: SECURITY_PRIVATE,
  })
  @ApiParam({ ...ID_PARAM, example: 110 })
  @ApiBody({ type: ProductDto, examples: BODY_EXAMPLES })
  @ApiOkResponse({
    description: 'Producto actualizado.',
    type: ProductResponseDto,
    examples: {
      updated: { summary: 'Producto editado', value: EXAMPLE_UPDATED_PRODUCT },
    },
  })
  @ApiBadRequestMixed(VALIDATION_DESCRIPTION, {
    ...VALIDATION_EXAMPLES,
    invalidId: {
      summary: 'id no numérico',
      value: {
        statusCode: 400,
        message: 'Validation failed (numeric string is expected)',
        error: 'Bad Request',
      },
    },
  })
  @ApiUnauthorized()
  @ApiForbiddenForManager()
  @ApiNotFound(
    'No existe un producto con ese id.',
    'El producto con id 99999 no existe',
  )
  @ApiConflict('Otro producto ya usa ese UPC.', UPC_CONFLICT)
  @ApiServerError(SERVER_ERROR)
  @Put(':id')
  @Auth('admin')
  replace(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ProductDto,
    @CurrentUser() user: AuthPayload,
  ) {
    return this.products.update(id, dto, user);
  }

  @ApiOperation({
    operationId: 'updateProduct',
    summary: 'Editar un producto (PATCH)',
    description: [
      'Igual que `PUT /products/{id}`. No es una edición parcial: exige `upcCode`, `categoryCode` y `subCategoryCode`, como pide el enunciado «al crear y al editar». Lo que no se envía de los campos opcionales se conserva.',
      '',
      ...WRITE_ACCESS,
      ...BODY_RULES,
      '',
      curl(
        `curl -X PATCH '${BASE_URL}/products/110' \\\n  ${AUTH_HEADERS} \\\n  ${JSON_HEADER} \\\n  -d '${NEW_PRODUCT}'`,
      ),
    ].join('\n'),
    security: SECURITY_PRIVATE,
  })
  @ApiParam({ ...ID_PARAM, example: 110 })
  @ApiBody({ type: ProductDto, examples: BODY_EXAMPLES })
  @ApiOkResponse({
    description: 'Producto actualizado.',
    type: ProductResponseDto,
    examples: {
      updated: { summary: 'Producto editado', value: EXAMPLE_UPDATED_PRODUCT },
    },
  })
  @ApiBadRequestMixed(VALIDATION_DESCRIPTION, {
    ...VALIDATION_EXAMPLES,
    invalidId: {
      summary: 'id no numérico',
      value: {
        statusCode: 400,
        message: 'Validation failed (numeric string is expected)',
        error: 'Bad Request',
      },
    },
  })
  @ApiUnauthorized()
  @ApiForbiddenForManager()
  @ApiNotFound(
    'No existe un producto con ese id.',
    'El producto con id 99999 no existe',
  )
  @ApiConflict('Otro producto ya usa ese UPC.', UPC_CONFLICT)
  @ApiServerError(SERVER_ERROR)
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
  @ApiOperation({
    operationId: 'deleteProductViaGet',
    summary: 'Eliminar un producto con GET',
    description: [
      'Elimina el producto de forma **definitiva**. Existe porque el enunciado pide un enlace `GET` en la tabla. Un `GET` que borra datos es inseguro (CSRF, precarga de enlaces); prefiere `DELETE /products/{id}`, que hace exactamente lo mismo.',
      '',
      ...DELETE_ACCESS,
      '',
      curl(`curl '${BASE_URL}/products/110/delete' \\\n  ${AUTH_HEADERS}`),
    ].join('\n'),
    security: SECURITY_PRIVATE,
  })
  @ApiParam({ ...ID_PARAM, example: 110 })
  @ApiOkResponse({
    description: 'Producto eliminado.',
    type: DeleteProductResponseDto,
    examples: {
      deleted: { summary: 'Eliminado', value: { id: 110, deleted: true } },
    },
  })
  @ApiInvalidId()
  @ApiUnauthorized()
  @ApiForbiddenForManager()
  @ApiNotFound(
    'No existe un producto con ese id.',
    'El producto con id 99999 no existe',
  )
  @ApiServerError(SERVER_ERROR)
  @Get(':id/delete')
  @Auth('admin')
  removeViaGet(@Param('id', ParseIntPipe) id: number) {
    return this.products.remove(id);
  }

  @ApiOperation({
    operationId: 'deleteProduct',
    summary: 'Eliminar un producto',
    description: [
      'Elimina el producto de forma **definitiva**. Es la alternativa correcta a `GET /products/{id}/delete`.',
      '',
      ...DELETE_ACCESS,
      '',
      curl(`curl -X DELETE '${BASE_URL}/products/110' \\\n  ${AUTH_HEADERS}`),
    ].join('\n'),
    security: SECURITY_PRIVATE,
  })
  @ApiParam({ ...ID_PARAM, example: 110 })
  @ApiOkResponse({
    description: 'Producto eliminado. Responde `200` con un cuerpo, no `204`.',
    type: DeleteProductResponseDto,
    examples: {
      deleted: { summary: 'Eliminado', value: { id: 110, deleted: true } },
    },
  })
  @ApiInvalidId()
  @ApiUnauthorized()
  @ApiForbiddenForManager()
  @ApiNotFound(
    'No existe un producto con ese id.',
    'El producto con id 99999 no existe',
  )
  @ApiServerError(SERVER_ERROR)
  @Delete(':id')
  @Auth('admin')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.products.remove(id);
  }
}
