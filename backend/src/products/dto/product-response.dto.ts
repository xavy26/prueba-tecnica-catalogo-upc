import { ApiProperty } from '@nestjs/swagger';
import { EXAMPLE_PRODUCT } from '../../docs/examples';
import type { ProductResponse } from '../product.mapper';

/** Solo documenta `ProductResponse`: el contrato real lo define esa interfaz. */
export class ProductResponseDto implements ProductResponse {
  @ApiProperty({
    description: 'Identificador del producto.',
    example: EXAMPLE_PRODUCT.id,
  })
  id!: number;

  @ApiProperty({
    description:
      'Código UPC de exactamente 12 dígitos, con ceros a la izquierda si los tiene. Es único.',
    example: EXAMPLE_PRODUCT.upcCode,
    pattern: '^\\d{12}$',
  })
  upcCode!: string;

  @ApiProperty({
    description: 'Descripción del producto. Puede ser una cadena vacía.',
    example: EXAMPLE_PRODUCT.upcDescription,
    maxLength: 255,
  })
  upcDescription!: string;

  @ApiProperty({
    description: 'Código de la categoría (la de su subcategoría).',
    example: EXAMPLE_PRODUCT.categoryCode,
  })
  categoryCode!: string;

  @ApiProperty({
    description: 'Código de la subcategoría. Pertenece a `categoryCode`.',
    example: EXAMPLE_PRODUCT.subCategoryCode,
  })
  subCategoryCode!: string;

  @ApiProperty({
    description: 'Fecha de alta, ISO 8601 en UTC y sin milisegundos.',
    example: EXAMPLE_PRODUCT.dateAdded,
    format: 'date-time',
  })
  dateAdded!: string;

  @ApiProperty({
    description:
      'Fecha de la última modificación, ISO 8601 en UTC y sin milisegundos.',
    example: EXAMPLE_PRODUCT.updatedDate,
    format: 'date-time',
  })
  updatedDate!: string;

  @ApiProperty({
    description: 'Quién creó el registro. `null` si el dato no existe.',
    example: EXAMPLE_PRODUCT.addedBy,
    nullable: true,
    type: String,
  })
  addedBy!: string | null;

  @ApiProperty({
    description:
      'Quién lo modificó por última vez. `null` si el dato no existe.',
    example: EXAMPLE_PRODUCT.modifiedBy,
    nullable: true,
    type: String,
  })
  modifiedBy!: string | null;
}

export class DeleteProductResponseDto {
  @ApiProperty({ description: 'Id del producto eliminado.', example: 110 })
  id!: number;

  @ApiProperty({ description: 'Siempre `true`.', example: true })
  deleted!: true;
}
