import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckResult,
  HealthCheckService,
  HealthIndicatorService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import {
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BASE_URL, SECURITY_NONE, curl } from '../docs/api-docs';
import { HealthResponseDto } from './dto/health-response.dto';

/** HU-E2: estado de la API y de la conexión a la base de datos. Sin token (lo usa Docker). */
@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly db: TypeOrmHealthIndicator,
    private readonly indicator: HealthIndicatorService,
  ) {}

  @ApiOperation({
    operationId: 'checkHealth',
    summary: 'Comprobar el estado de la API y de la base de datos',
    description: [
      'Verifica que la API responde (`api`, con sus segundos en marcha) y que PostgreSQL contesta a un `ping` en menos de 3 segundos (`database`). Docker Compose lo usa como healthcheck del servicio `api`.',
      '',
      '- **Acceso:** público. No pide token ni `X-Jwt-Secret`.',
      '- **Respuesta:** `200` si todo está arriba; `503` si la base de datos no responde.',
      '',
      curl(`curl -i '${BASE_URL}/health'`),
    ].join('\n'),
    security: SECURITY_NONE,
  })
  @ApiOkResponse({
    description: 'La API y la base de datos están arriba.',
    type: HealthResponseDto,
    examples: {
      ok: {
        summary: 'Todo arriba',
        value: {
          status: 'ok',
          info: {
            api: { uptimeSeconds: 21, status: 'up' },
            database: { status: 'up' },
          },
          error: {},
          details: {
            api: { uptimeSeconds: 21, status: 'up' },
            database: { status: 'up' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 503,
    description:
      'La base de datos no responde. Lo emite `@nestjs/terminus`; la API sigue viva y por eso `api` aparece en `info`.',
    type: HealthResponseDto,
    examples: {
      databaseDown: {
        summary: 'Base de datos caída',
        value: {
          status: 'error',
          info: { api: { uptimeSeconds: 41, status: 'up' } },
          error: { database: { status: 'down' } },
          details: {
            api: { uptimeSeconds: 41, status: 'up' },
            database: { status: 'down' },
          },
        },
      },
    },
  })
  @Get()
  // La documentación de Swagger se escribe aquí: la de terminus no admite ejemplos y duplica las respuestas.
  @HealthCheck({ noCache: true, swaggerDocumentation: false })
  check(): Promise<HealthCheckResult> {
    return this.health.check([
      () =>
        this.indicator
          .check('api')
          .up({ uptimeSeconds: Math.round(process.uptime()) }),
      () => this.db.pingCheck('database', { timeout: 3000 }),
    ]);
  }
}
