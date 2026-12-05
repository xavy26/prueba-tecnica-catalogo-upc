import { ArgumentsHost, ForbiddenException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AllExceptionsFilter } from './all-exceptions.filter';

function run(exception: unknown, expose: string) {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const host = {
    switchToHttp: () => ({ getResponse: () => ({ status }) }),
  } as unknown as ArgumentsHost;
  const config = { get: () => expose } as unknown as ConfigService;
  new AllExceptionsFilter(config).catch(exception, host);
  return {
    status: status.mock.calls[0][0] as number,
    body: json.mock.calls[0][0] as Record<string, unknown>,
  };
}

describe('AllExceptionsFilter', () => {
  beforeAll(() =>
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined),
  );

  it('respeta el código de las HttpException (403)', () => {
    const { status, body } = run(new ForbiddenException('no'), 'true');
    expect(status).toBe(403);
    expect(body).toMatchObject({ statusCode: 403 });
  });

  it('500 con mensaje técnico y detalle del driver cuando EXPOSE_ERROR_DETAILS=true', () => {
    const err = Object.assign(new Error('duplicate key value'), {
      driverError: {
        detail: 'Key (upc_code)=(1) already exists.',
        code: '23505',
      },
    });
    const { status, body } = run(err, 'true');
    expect(status).toBe(500);
    expect(body).toMatchObject({
      message: 'duplicate key value',
      detail: 'Key (upc_code)=(1) already exists.',
      code: '23505',
    });
    expect(body.stack).toEqual(expect.any(String));
  });

  it('500 genérico cuando EXPOSE_ERROR_DETAILS=false', () => {
    const { body } = run(new Error('secreto interno'), 'false');
    expect(body).toEqual({
      statusCode: 500,
      message: 'Error interno del servidor',
    });
  });
});
