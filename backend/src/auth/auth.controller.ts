import { Controller, Get, Headers, Query } from '@nestjs/common';
import {
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  ApiServerError,
  ApiUnauthorizedLogin,
  ApiValidationError,
  BASE_URL,
  SECRET_PLACEHOLDER,
  SECURITY_NONE,
  curl,
} from '../docs/api-docs';
import { EXAMPLE_JWT } from '../docs/examples';
import { LoginResponseDto } from './dto/login-response.dto';
import { AuthService } from './auth.service';
import { LoginQueryDto } from './dto/login-query.dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /**
   * GET /auth/login?username=&password= (así lo exige el PDF).
   * Riesgo documentado: las credenciales viajan en la URL y quedan en logs/historial.
   */
  @ApiOperation({
    operationId: 'login',
    summary: 'Iniciar sesión y obtener un JWT',
    description: [
      'Valida el usuario y la contraseña y devuelve un JWT HS256 **sin expiración** con los claims `sub`, `username`, `role` e `iat`.',
      '',
      '- **Acceso:** público (aún no hay token), pero exige el header `X-Jwt-Secret`, que debe ser igual al `JWT_SECRET` del servidor (se compara en tiempo constante). Un secreto distinto se rechaza: así nadie firma tokens con un secreto propio.',
      '- **Credenciales por URL:** el enunciado exige `GET` con `username` y `password` en la query. Quedan en logs e historial; es un riesgo documentado en el README.',
      '- **Después del login:** envía el token en `Authorization: Bearer <accessToken>` junto con `X-Jwt-Secret`. En crear y editar también se acepta en el campo `token` del body.',
      '- **Roles:** `admin` (consulta y escribe) y `manager` (solo consulta).',
      '',
      curl(
        `curl -G '${BASE_URL}/auth/login' \\\n  -H 'X-Jwt-Secret: ${SECRET_PLACEHOLDER}' \\\n  --data-urlencode 'username=admin@prueba.local' \\\n  --data-urlencode 'password=Admin123!'`,
      ),
    ].join('\n'),
    // Sin esquema de seguridad: X-Jwt-Secret va como parámetro de cabecera obligatorio. Con los dos,
    // Swagger UI enviaría el header duplicado y la API lo rechazaría.
    security: SECURITY_NONE,
  })
  @ApiHeader({
    name: 'x-jwt-secret',
    required: true,
    description:
      'Debe ser igual al `JWT_SECRET` del servidor (en el `.env` versionado: `cambia-este-secreto`). También se puede fijar una vez con *Authorize*.',
    schema: { type: 'string', example: 'cambia-este-secreto' },
  })
  @ApiOkResponse({
    description: 'Credenciales correctas. Devuelve el token.',
    type: LoginResponseDto,
    examples: {
      admin: {
        summary: 'Login de un administrador',
        value: { accessToken: EXAMPLE_JWT },
      },
    },
  })
  @ApiValidationError(
    'Falta `username` o `password`, o no son texto. Solo se informa el primer problema de cada campo.',
    {
      missingPassword: {
        summary: 'Falta la contraseña',
        value: {
          statusCode: 400,
          message: ['password es obligatorio'],
          error: 'Bad Request',
        },
      },
      missingBoth: {
        summary: 'Faltan los dos campos',
        value: {
          statusCode: 400,
          message: ['username es obligatorio', 'password es obligatorio'],
          error: 'Bad Request',
        },
      },
    },
  )
  @ApiUnauthorizedLogin()
  @ApiServerError('Error inesperado, por ejemplo la base de datos no responde.')
  @Get('login')
  login(
    @Query() query: LoginQueryDto,
    @Headers('x-jwt-secret') secret?: string,
  ) {
    return this.auth.login(query.username, query.password, secret);
  }
}
