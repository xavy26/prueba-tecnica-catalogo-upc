import { applyDecorators } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import {
  ErrorResponseDto,
  InternalServerErrorResponseDto,
  ValidationErrorResponseDto,
} from './error.dto';

/** Nombres de los esquemas de seguridad registrados en `DocumentBuilder`. */
export const BEARER = 'bearer';
export const JWT_SECRET = 'jwt-secret';

/** Rutas privadas: Authorization: Bearer **y** X-Jwt-Secret (ambos a la vez). */
export const SECURITY_PRIVATE = [{ [BEARER]: [], [JWT_SECRET]: [] }];
/** Rutas públicas. */
export const SECURITY_NONE: Record<string, string[]>[] = [];

export const BASE_URL = 'http://localhost:3000';
export const SECRET_PLACEHOLDER = 'cambia-este-secreto';

/** Bloque de código de la descripción de una operación. */
export const curl = (command: string): string =>
  ['```bash', command, '```'].join('\n');

type Examples = Record<
  string,
  { summary: string; value: Record<string, unknown> }
>;

const message = (
  statusCode: number,
  error: string,
  text: string | string[],
): Record<string, unknown> => ({ statusCode, message: text, error });

const json = (schema: object, examples: Examples) => ({
  'application/json': { schema, examples },
});

const errorSchema = { $ref: getSchemaPath(ErrorResponseDto) };
const validationSchema = { $ref: getSchemaPath(ValidationErrorResponseDto) };

const MODELS = ApiExtraModels(
  ErrorResponseDto,
  ValidationErrorResponseDto,
  InternalServerErrorResponseDto,
);

/** 401 de las rutas privadas. Las causas salen de `AuthService` y `JwtGuard`. */
export const ApiUnauthorized = () =>
  applyDecorators(
    MODELS,
    ApiResponse({
      status: 401,
      description:
        'No autenticado. Falta o no coincide `X-Jwt-Secret`, falta el token o el token no es válido.',
      content: json(errorSchema, {
        missingSecret: {
          summary: 'Falta el header X-Jwt-Secret',
          value: message(401, 'Unauthorized', 'Falta el header X-Jwt-Secret'),
        },
        invalidSecret: {
          summary: 'X-Jwt-Secret distinto del JWT_SECRET del servidor',
          value: message(401, 'Unauthorized', 'X-Jwt-Secret inválido'),
        },
        missingToken: {
          summary: 'Sin Authorization: Bearer ni campo token en el body',
          value: message(401, 'Unauthorized', 'Token requerido'),
        },
        invalidToken: {
          summary: 'Token con firma incorrecta, alterado o con otra forma',
          value: message(401, 'Unauthorized', 'Token inválido'),
        },
      }),
    }),
  );

/** 401 del login. Las causas salen de `AuthService.login`. */
export const ApiUnauthorizedLogin = () =>
  applyDecorators(
    MODELS,
    ApiResponse({
      status: 401,
      description:
        'No se pudo iniciar sesión: falta o no coincide `X-Jwt-Secret`, el usuario no existe o la contraseña es incorrecta.',
      content: json(errorSchema, {
        missingSecret: {
          summary: 'Falta el header X-Jwt-Secret',
          value: message(401, 'Unauthorized', 'Falta el header X-Jwt-Secret'),
        },
        invalidSecret: {
          summary: 'X-Jwt-Secret distinto del JWT_SECRET del servidor',
          value: message(401, 'Unauthorized', 'X-Jwt-Secret inválido'),
        },
        unknownUser: {
          summary: 'Usuario inexistente',
          value: message(401, 'Unauthorized', 'El usuario no existe'),
        },
        wrongPassword: {
          summary: 'Contraseña incorrecta',
          value: message(401, 'Unauthorized', 'La contraseña es incorrecta'),
        },
      }),
    }),
  );

/** 403 de las rutas que exigen el rol `admin`. */
export const ApiForbiddenForManager = () =>
  applyDecorators(
    MODELS,
    ApiResponse({
      status: 403,
      description:
        'El token es válido, pero su rol no es `admin`. El rol `manager` solo puede consultar.',
      content: json(errorSchema, {
        manager: {
          summary: 'Usuario con rol manager',
          value: message(
            403,
            'Forbidden',
            'El rol manager no tiene permiso para esta operación (se requiere: admin)',
          ),
        },
      }),
    }),
  );

/** 400 por validación del cuerpo o de la query (`ValidationPipe`). */
export const ApiValidationError = (description: string, examples: Examples) =>
  applyDecorators(
    MODELS,
    ApiResponse({
      status: 400,
      description,
      content: json(validationSchema, examples),
    }),
  );

/** 400 mixto: validación (lista) y reglas de negocio (texto). */
export const ApiBadRequestMixed = (description: string, examples: Examples) =>
  applyDecorators(
    MODELS,
    ApiResponse({
      status: 400,
      description,
      content: json({ oneOf: [validationSchema, errorSchema] }, examples),
    }),
  );

/** 400 de `ParseIntPipe` cuando `:id` no es numérico. */
export const ApiInvalidId = () =>
  applyDecorators(
    MODELS,
    ApiResponse({
      status: 400,
      description: 'El parámetro `id` no es un número entero.',
      content: json(errorSchema, {
        invalidId: {
          summary: 'id no numérico',
          value: message(
            400,
            'Bad Request',
            'Validation failed (numeric string is expected)',
          ),
        },
      }),
    }),
  );

export const ApiNotFound = (description: string, text: string) =>
  applyDecorators(
    MODELS,
    ApiResponse({
      status: 404,
      description,
      content: json(errorSchema, {
        notFound: {
          summary: 'No existe',
          value: message(404, 'Not Found', text),
        },
      }),
    }),
  );

export const ApiConflict = (description: string, examples: Examples) =>
  applyDecorators(
    MODELS,
    ApiResponse({
      status: 409,
      description,
      content: json(errorSchema, examples),
    }),
  );

/** 500 del filtro global `AllExceptionsFilter`. */
export const ApiServerError = (description: string) =>
  applyDecorators(
    MODELS,
    ApiResponse({
      status: 500,
      description,
      content: json(
        { $ref: getSchemaPath(InternalServerErrorResponseDto) },
        {
          databaseDown: {
            summary: 'Base de datos inaccesible (EXPOSE_ERROR_DETAILS=true)',
            value: {
              statusCode: 500,
              message: 'AggregateError ECONNREFUSED',
              error: 'AggregateError',
              detail: null,
              code: 'ECONNREFUSED',
              stack:
                'AggregateError [ECONNREFUSED]: \n    at internalConnectMultiple (node:net:1492:18)',
            },
          },
          hidden: {
            summary: 'Con EXPOSE_ERROR_DETAILS=false',
            value: { statusCode: 500, message: 'Error interno del servidor' },
          },
        },
      ),
    }),
  );
