import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BEARER, JWT_SECRET } from './api-docs';

/** Rutas donde se publica la documentación. */
export const SWAGGER_PATH = 'docs';
export const OPENAPI_JSON_PATH = 'docs-json';
export const OPENAPI_YAML_PATH = 'docs-yaml';

/** Versión de `package.json`: funciona desde `src/` (Jest) y desde `dist/`. */
function packageVersion(): string {
  const file = join(__dirname, '..', '..', 'package.json');
  return (JSON.parse(readFileSync(file, 'utf8')) as { version: string })
    .version;
}

const DESCRIPTION = `
API REST del **Catálogo de Productos UPC**: carga inicial desde CSV, consulta y mantenimiento de productos, y autenticación con JWT.

## Cómo probarla desde esta página

1. Abre **GET /auth/login** y pulsa *Try it out*. Escribe \`admin@prueba.local\` / \`Admin123!\` (o \`manager@prueba.local\` / \`Manager123!\`) y, en \`x-jwt-secret\`, el valor de \`JWT_SECRET\` (\`cambia-este-secreto\` en el \`.env\` versionado).
2. Copia el \`accessToken\` de la respuesta.
3. Pulsa *Authorize* y rellena **los dos** campos: \`jwt-secret\` con el mismo secreto y \`bearer\` con el token (sin la palabra \`Bearer\`).
4. Las rutas con candado ya se pueden ejecutar.

## Autenticación

Las rutas privadas (las del candado) exigen **las dos** cosas:

- \`X-Jwt-Secret\`: debe ser igual al \`JWT_SECRET\` del servidor. Si no coincide, responde \`401\`.
- \`Authorization: Bearer <accessToken>\`. En crear y editar productos también se acepta el token en el campo \`token\` del body.

El token es un JWT HS256 **sin expiración**.

## Roles

| Rol | Puede |
|---|---|
| \`admin\` | Consultar, crear, editar y eliminar productos. |
| \`manager\` | Solo consultar (productos y categorías). Las escrituras responden \`403\`. |

## Formato de los errores

Todos los errores son JSON. Los de negocio y autenticación traen \`{ statusCode, message, error }\` con \`message\` de texto; los de validación traen \`message\` como lista. Un error no controlado responde \`500\` y, con \`EXPOSE_ERROR_DETAILS=true\`, incluye el detalle técnico y el *stack*.

## Riesgos conocidos

Varias decisiones vienen exigidas por el enunciado y están documentadas en el README: credenciales en la URL del login, token sin expiración, contraseñas en claro, un \`GET\` que elimina y errores con *stack*.
`.trim();

export function buildOpenApiConfig() {
  return new DocumentBuilder()
    .setTitle('API del Catálogo de Productos UPC')
    .setDescription(DESCRIPTION)
    .setVersion(packageVersion())
    .addApiKey(
      {
        type: 'apiKey',
        in: 'header',
        name: 'X-Jwt-Secret',
        description:
          'Secreto con el que se firma y valida el JWT. Debe ser igual al `JWT_SECRET` del servidor; si no, `401`.',
      },
      JWT_SECRET,
    )
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description:
          'Token que devuelve `GET /auth/login`. Pega solo el token, sin la palabra `Bearer`.',
      },
      BEARER,
    )
    .addTag('Authentication', 'Inicio de sesión y emisión del JWT.')
    .addTag(
      'Catalog',
      'Categorías y subcategorías, solo lectura. Alimentan las listas dependientes del formulario.',
    )
    .addTag(
      'Products',
      'Consulta (admin y manager) y mantenimiento (solo admin) de productos.',
    )
    .addTag(
      'Initial load',
      'Carga inicial de datos desde `productos.csv`, repetible sin duplicar.',
    )
    .addTag('Health', 'Estado de la API y de la base de datos.')
    .build();
}

export function createOpenApiDocument(app: INestApplication): OpenAPIObject {
  return SwaggerModule.createDocument(app, buildOpenApiConfig());
}

/** Publica Swagger UI en `/docs`, el JSON en `/docs-json` y el YAML en `/docs-yaml`. */
export function setupSwagger(app: INestApplication): void {
  SwaggerModule.setup(SWAGGER_PATH, app, createOpenApiDocument(app), {
    jsonDocumentUrl: OPENAPI_JSON_PATH,
    yamlDocumentUrl: OPENAPI_YAML_PATH,
    customSiteTitle: 'API Catálogo de Productos UPC',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });
}
