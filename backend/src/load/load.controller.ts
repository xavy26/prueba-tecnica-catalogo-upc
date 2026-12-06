import { Controller, HttpCode, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiServerError,
  BASE_URL,
  SECURITY_NONE,
  curl,
} from '../docs/api-docs';
import { EXAMPLE_LOAD_SUMMARY } from '../docs/examples';
import { LoadSummaryDto } from './dto/load-summary.dto';
import { LoadService, LoadSummary } from './load.service';

@ApiTags('Initial load')
@Controller('load')
export class LoadController {
  constructor(private readonly loadService: LoadService) {}

  /** Carga inicial desde el CSV. Sin token, para facilitar la instalación (HU-01). */
  @ApiOperation({
    operationId: 'runInitialLoad',
    summary: 'Ejecutar la carga inicial desde el CSV',
    description: [
      'Lee `productos.csv`, valida cada fila y carga categorías, subcategorías y productos, además de los usuarios de prueba. Equivale al comando `pnpm run load`.',
      '',
      '- **Acceso:** público (sin token), para facilitar la instalación (HU-01). Es un riesgo documentado en el README.',
      '- **Cuerpo:** no lleva. No hay parámetros.',
      '- **Idempotente:** repetirla no duplica nada; `newlyInserted` es `0` en la segunda ejecución y no pisa las ediciones.',
      '- **Reglas:** el UPC debe tener 12 dígitos y ser único; la subcategoría debe pertenecer a la categoría; las fechas son ISO 8601 UTC. Las 120 filas quedan auditadas en la tabla `import_rows`, con el motivo de cada rechazo.',
      '- **Archivo:** busca `CSV_PATH`, `../data/productos.csv` o `./data/productos.csv`, en ese orden.',
      '',
      curl(`curl -X POST '${BASE_URL}/load'`),
    ].join('\n'),
    security: SECURITY_NONE,
  })
  @ApiOkResponse({
    description:
      'La carga terminó. El resumen distingue lo cargado, lo repetido, lo rechazado y los avisos. Responde `200`, no `201`.',
    type: LoadSummaryDto,
    examples: {
      repeated: {
        summary: 'Repetición (nada nuevo)',
        value: EXAMPLE_LOAD_SUMMARY,
      },
      first: {
        summary: 'Primera ejecución',
        value: { ...EXAMPLE_LOAD_SUMMARY, newlyInserted: 109 },
      },
    },
  })
  @ApiServerError(
    'No se encontró `productos.csv`, el encabezado no es el esperado o la base de datos no responde. La transacción se revierte.',
  )
  @Post()
  @HttpCode(200)
  run(): Promise<LoadSummary> {
    return this.loadService.run();
  }
}
