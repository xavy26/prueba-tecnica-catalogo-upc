import { HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  function build(dbUp: boolean) {
    const check = jest.fn(
      async (indicators: (() => Promise<Record<string, unknown>>)[]) => {
        const results = await Promise.all(indicators.map((i) => i()));
        return {
          status: dbUp ? 'ok' : 'error',
          info: Object.assign({}, ...results),
        };
      },
    );
    const up = jest.fn().mockReturnValue({ api: { status: 'up' } });
    const indicator = { check: jest.fn().mockReturnValue({ up }) };
    const db = {
      pingCheck: jest
        .fn()
        .mockResolvedValue({ database: { status: dbUp ? 'up' : 'down' } }),
    };
    const controller = new HealthController(
      { check } as unknown as HealthCheckService,
      db as unknown as TypeOrmHealthIndicator,
      indicator,
    );
    return { controller, db };
  }

  it('reporta la API y la base de datos', async () => {
    const { controller, db } = build(true);
    const result = await controller.check();
    expect(result.status).toBe('ok');
    expect(result.info).toMatchObject({
      api: { status: 'up' },
      database: { status: 'up' },
    });
    expect(db.pingCheck).toHaveBeenCalledWith('database', { timeout: 3000 });
  });

  it('refleja la base de datos caída', async () => {
    const { controller } = build(false);
    const result = await controller.check();
    expect(result.status).toBe('error');
    expect(result.info).toMatchObject({ database: { status: 'down' } });
  });
});
