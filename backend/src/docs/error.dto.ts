import { ApiProperty } from '@nestjs/swagger';

/** Error de negocio o de autenticación: `message` es un texto. Lo genera una `HttpException`. */
export class ErrorResponseDto {
  @ApiProperty({ description: 'Código HTTP de la respuesta.', example: 404 })
  statusCode!: number;

  @ApiProperty({
    description: 'Motivo del error, en español.',
    example: 'El producto con id 99999 no existe',
  })
  message!: string;

  @ApiProperty({
    description: 'Nombre estándar del código HTTP.',
    example: 'Not Found',
  })
  error!: string;
}

/** Error de validación del cuerpo o de la query: `message` es la lista de campos con problema. */
export class ValidationErrorResponseDto {
  @ApiProperty({ description: 'Código HTTP de la respuesta.', example: 400 })
  statusCode!: number;

  @ApiProperty({
    description:
      'Un mensaje por cada campo inválido. Solo se reporta el primer problema de cada campo.',
    type: [String],
    example: [
      'upcCode es obligatorio',
      'categoryCode es obligatorio',
      'subCategoryCode es obligatorio',
    ],
  })
  message!: string[];

  @ApiProperty({
    description: 'Nombre estándar del código HTTP.',
    example: 'Bad Request',
  })
  error!: string;
}

/**
 * Cualquier error no controlado. Con `EXPOSE_ERROR_DETAILS=true` (valor por defecto del `.env`
 * versionado) incluye el detalle técnico y el stack; con `false` solo `statusCode` y `message`.
 */
export class InternalServerErrorResponseDto {
  @ApiProperty({ description: 'Código HTTP de la respuesta.', example: 500 })
  statusCode!: number;

  @ApiProperty({
    description:
      'Mensaje técnico del error, o «Error interno del servidor» si EXPOSE_ERROR_DETAILS=false.',
    example: 'AggregateError ECONNREFUSED',
  })
  message!: string;

  @ApiProperty({
    required: false,
    description:
      'Nombre de la clase del error. Solo con EXPOSE_ERROR_DETAILS=true.',
    example: 'AggregateError',
  })
  error?: string;

  @ApiProperty({
    required: false,
    nullable: true,
    type: String,
    description:
      'Detalle del controlador de PostgreSQL, si existe. Solo con EXPOSE_ERROR_DETAILS=true.',
    example: null,
  })
  detail?: string | null;

  @ApiProperty({
    required: false,
    nullable: true,
    type: String,
    description:
      'Código de error de PostgreSQL o de Node.js. Solo con EXPOSE_ERROR_DETAILS=true.',
    example: 'ECONNREFUSED',
  })
  code?: string | null;

  @ApiProperty({
    required: false,
    description: 'Stack trace. Solo con EXPOSE_ERROR_DETAILS=true.',
    example:
      'AggregateError [ECONNREFUSED]: \n    at internalConnectMultiple (node:net:1492:18)',
  })
  stack?: string;
}
