import { ApiProperty } from '@nestjs/swagger';
import { EXAMPLE_LOAD_SUMMARY } from '../../docs/examples';
import type { LoadSummary } from '../load.service';

class LoadTotalsDto {
  @ApiProperty({ description: 'Categorías en la base de datos.', example: 5 })
  categories!: number;

  @ApiProperty({
    description: 'Subcategorías en la base de datos.',
    example: 17,
  })
  subCategories!: number;

  @ApiProperty({ description: 'Productos en la base de datos.', example: 109 })
  products!: number;

  @ApiProperty({
    description: 'Usuarios de prueba (admin y manager).',
    example: 2,
  })
  users!: number;
}

class LoadLineDto {
  @ApiProperty({
    description: 'Línea del archivo CSV (1 es el encabezado).',
    example: 32,
  })
  line!: number;

  @ApiProperty({
    description: 'Motivo del rechazo o del aviso.',
    example:
      'UpcCode inválido "10433218194": debe tener exactamente 12 dígitos',
  })
  reason!: string;
}

/** Solo documenta `LoadSummary`: el contrato real lo define esa interfaz. */
export class LoadSummaryDto implements LoadSummary {
  @ApiProperty({
    description: 'Filas de datos leídas del CSV (sin el encabezado).',
    example: EXAMPLE_LOAD_SUMMARY.totalRows,
  })
  totalRows!: number;

  @ApiProperty({
    description: 'Filas válidas, incluidas las que traen un aviso.',
    example: EXAMPLE_LOAD_SUMMARY.loaded,
  })
  loaded!: number;

  @ApiProperty({
    description:
      'Productos insertados en ESTA ejecución. Es 0 al repetir la carga: el proceso es idempotente.',
    example: EXAMPLE_LOAD_SUMMARY.newlyInserted,
  })
  newlyInserted!: number;

  @ApiProperty({
    description: 'Filas idénticas a otra anterior (mismo UPC y mismos datos).',
    example: EXAMPLE_LOAD_SUMMARY.duplicates,
  })
  duplicates!: number;

  @ApiProperty({
    description:
      'Filas que no se cargan (UPC inválido o repetido con datos distintos, fecha inválida, subcategoría que no pertenece a la categoría…).',
    example: EXAMPLE_LOAD_SUMMARY.rejected,
  })
  rejected!: number;

  @ApiProperty({
    description:
      'Filas cargadas con una observación (descripción vacía, fechas invertidas).',
    example: EXAMPLE_LOAD_SUMMARY.warnings,
  })
  warnings!: number;

  @ApiProperty({
    description: 'Totales actuales en la base de datos.',
    type: LoadTotalsDto,
  })
  totals!: LoadSummary['totals'];

  @ApiProperty({
    description: 'Una entrada por fila rechazada.',
    type: [LoadLineDto],
  })
  rejections!: LoadSummary['rejections'];

  @ApiProperty({
    description: 'Una entrada por fila cargada con aviso.',
    type: [LoadLineDto],
  })
  warningDetails!: LoadSummary['warningDetails'];
}
