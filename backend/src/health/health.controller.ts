import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckResult,
  HealthCheckService,
  HealthIndicatorService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';

/** HU-E2: estado de la API y de la conexión a la base de datos. Sin token (lo usa Docker). */
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly db: TypeOrmHealthIndicator,
    private readonly indicator: HealthIndicatorService,
  ) {}

  @Get()
  @HealthCheck()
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
