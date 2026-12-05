import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';

/**
 * HttpException (400/401/403/404/409…) conserva su respuesta.
 * Cualquier otro error → 500 con el mensaje técnico completo y su detalle (HU-02 CA10),
 * mientras EXPOSE_ERROR_DETAILS=true. Riesgo documentado: filtra internos (SQL, stack).
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exceptions');

  constructor(private readonly config: ConfigService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      res
        .status(exception.getStatus())
        .json(
          typeof body === 'string'
            ? { statusCode: exception.getStatus(), message: body }
            : body,
        );
      return;
    }

    const err =
      exception instanceof Error ? exception : new Error(String(exception));
    this.logger.error(err.message, err.stack);

    const expose = this.config.get<string>('EXPOSE_ERROR_DETAILS') === 'true';
    const driver = (err as { driverError?: { detail?: string; code?: string } })
      .driverError;
    const nodeCode = (err as { code?: string }).code;
    // Errores como AggregateError (ECONNREFUSED) llegan con message vacío.
    const technical =
      err.message || [err.name, nodeCode].filter(Boolean).join(' ');
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: expose ? technical : 'Error interno del servidor',
      ...(expose && {
        error: err.name,
        detail: driver?.detail ?? (err as { detail?: string }).detail ?? null,
        code: driver?.code ?? nodeCode ?? null,
        stack: err.stack,
      }),
    });
  }
}
