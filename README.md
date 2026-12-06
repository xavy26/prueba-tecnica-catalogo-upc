# Catálogo de Productos UPC

Aplicación full-stack para administrar un catálogo de productos identificados por código UPC.
Cumple la prueba técnica «Catálogo de Productos UPC» (el PDF del enunciado no se incluye en el repositorio).

| Capa | Tecnología | Puerto |
|---|---|---|
| Base de datos | PostgreSQL 16 (`docker-compose.yml`) | 5432 |
| API | Node.js + NestJS 11 + TypeORM | 3000 |
| Front | React + Next.js 16 (App Router) + Tailwind + shadcn/ui | 3001 |

## Requisitos

Node.js 20 o superior (probado con 24), pnpm (probado con 12; `corepack enable` instala la versión fijada en `packageManager`), Docker con Compose v2 y los puertos 5432, 3000 y 3001 libres.

## Puesta en marcha (desde cero)

```bash
# 1. Base de datos. El .env de la raíz YA está en el repositorio: no hay que crearlo ni editarlo.
docker compose up -d
docker compose ps                         # db debe aparecer como (healthy)

# 2. API + carga inicial
cd backend
pnpm install
pnpm run load                             # migraciones + CSV + usuarios; imprime un resumen JSON
pnpm run start:dev                       # http://localhost:3000

# 3. Front (en otra terminal)
cd frontend
pnpm install
pnpm run dev                             # http://localhost:3001
```

Abre http://localhost:3001 e inicia sesión con las credenciales de la siguiente sección.
Para borrar todo y empezar de nuevo: `docker compose down -v`.

### Credenciales de prueba

| Usuario | Contraseña | Rol | Permisos |
|---|---|---|---|
| `admin@prueba.local` | `Admin123!` | admin | Consultar, crear, editar y eliminar |
| `manager@prueba.local` | `Manager123!` | manager | Solo consultar (GET) |

La pantalla de login incluye botones «Usar» que rellenan estas credenciales.

### Ejemplo de login y de uso con `curl`

```bash
# Login: devuelve { "accessToken": "..." }. El header X-Jwt-Secret es obligatorio en TODAS las peticiones.
curl -H "X-Jwt-Secret: cambia-este-secreto" \
  "http://localhost:3000/auth/login?username=admin@prueba.local&password=Admin123!"

# Consultas (GET): el token va en Authorization: Bearer
TOKEN=<accessToken>
curl -H "X-Jwt-Secret: cambia-este-secreto" -H "Authorization: Bearer $TOKEN" http://localhost:3000/products

# Crear / editar: el token va en el body (campo "token")
curl -X POST http://localhost:3000/products \
  -H "X-Jwt-Secret: cambia-este-secreto" -H "Content-Type: application/json" \
  -d '{"upcCode":"123456789012","upcDescription":"Producto de prueba","categoryCode":"LAC","subCategoryCode":"LAC-LEC","token":"'$TOKEN'"}'

# Eliminar (GET, como pide el PDF; no hay body, el token va en Bearer)
curl -H "X-Jwt-Secret: cambia-este-secreto" -H "Authorization: Bearer $TOKEN" http://localhost:3000/products/1/delete
```

## Variables de entorno

El archivo `.env` está versionado a propósito (lo exige la prueba) para que el proyecto levante sin configurar nada.

| Archivo | Variable | Valor | Uso |
|---|---|---|---|
| `.env` | `POSTGRES_*`, `DATABASE_URL` | `prueba` / `prueba123` / `productos_upc` | Docker Compose y API |
| `.env` | `JWT_SECRET` | `cambia-este-secreto` | Secreto con el que la API acepta y firma tokens |
| `.env` | `PORT`, `EXPOSE_ERROR_DETAILS` | `3000`, `true` | Puerto y detalle técnico en errores 500 |
| `frontend/.env` | `NEXT_PUBLIC_API_URL` | `http://localhost:3000` | URL de la API |
| `frontend/.env` | `NEXT_PUBLIC_JWT_SECRET` | `cambia-este-secreto` | Debe ser igual a `JWT_SECRET` |

## Carga inicial (HU-01)

`pnpm run load` (en `backend/`) o `POST http://localhost:3000/load` (sin token). Aplica las migraciones, carga el CSV y
crea los dos usuarios. **Se puede ejecutar todas las veces que se quiera sin duplicar datos.** Resultado con el CSV entregado:

```json
{ "totalRows": 120, "loaded": 109, "newlyInserted": 109, "duplicates": 1, "rejected": 10, "warnings": 2,
  "totals": { "categories": 5, "subCategories": 17, "products": 109, "users": 2 } }
```

Las 120 filas del CSV quedan auditadas en la tabla `import_rows`, con su estado y el motivo:

```bash
docker exec -it prueba-upc-db psql -U prueba -d productos_upc \
  -c "select line_number, status, reason from import_rows where status <> 'loaded' order by line_number"
```

## Endpoints

Todas las peticiones llevan `X-Jwt-Secret`. Sin token o con token inválido: 401. Manager en una operación de escritura: 403.

| Método | Ruta | Token | Rol | Respuestas |
|---|---|---|---|---|
| GET | `/auth/login?username=&password=` | no | — | 200 `{accessToken}` · 400 · 401 (usuario inexistente / contraseña incorrecta) |
| GET | `/products` | Bearer | admin, manager | 200 |
| GET | `/products/:id` | Bearer | admin, manager | 200 · 404 |
| POST | `/products` | `body.token` | admin | 201 · 400 · 403 · 409 |
| PUT / PATCH | `/products/:id` | `body.token` | admin | 200 · 400 · 403 · 404 · 409 |
| GET | `/products/:id/delete` | Bearer | admin | 200 · 403 · 404 |
| DELETE | `/products/:id` | Bearer | admin | 200 · 403 · 404 (alias REST) |
| GET | `/categories` | Bearer | admin, manager | 200 |
| GET | `/categories/:categoryCode/subcategories` | Bearer | admin, manager | 200 · 404 |
| POST | `/load` | no | — | 200 (resumen de la carga) |
| GET | `/health` | no | — | 200 / 503 (API y base de datos) |

Fechas en ISO 8601 UTC (`2026-01-15T14:30:00Z`). `upcCode` siempre es un texto de 12 dígitos.
El token también puede ir en `Authorization: Bearer` en las escrituras; `body.token` es la alternativa que pide el enunciado.

### Documentación Swagger / OpenAPI

Con la API en marcha (`pnpm run start:dev`):

| Qué | URL |
|---|---|
| Swagger UI (con *Try it out* y *Authorize*) | http://localhost:3000/docs |
| Documento OpenAPI en JSON | http://localhost:3000/docs-json |
| Documento OpenAPI en YAML | http://localhost:3000/docs-yaml |

Documenta las 12 operaciones: parámetros, cuerpo con ejemplos, esquema de seguridad, cada respuesta posible (200, 201, 400, 401, 403,
404, 409, 500, 503) con su ejemplo JSON y un `curl` listo para copiar. Para probar: ejecuta `GET /auth/login` (rellena también
`x-jwt-secret`), pulsa *Authorize* y pega el secreto y el `accessToken`. Un test (`backend/src/docs/swagger.spec.ts`) falla si una
ruta nueva no se documenta.

## Pruebas (HU-E1)

```bash
cd backend
pnpm test           # 162 pruebas con Jest (incluye la cobertura de la documentación OpenAPI)
pnpm run test:cov   # con cobertura
```

Cubren: campos obligatorios, UPC único (409), subcategoría de la categoría, 404, login (usuario inexistente,
contraseña incorrecta, secreto inválido), JWT HS256 (rechaza `alg=none` y otros algoritmos), permisos por rol
(manager recibe 403 en POST/PUT/PATCH/DELETE y en `GET /:id/delete`, probado por HTTP real con supertest),
validación de filas del CSV y filtro de errores.

## Salud y Docker de la API (HU-E2)

`GET /health` informa el estado de la API y de la conexión a PostgreSQL (200 `ok` / 503 `error`).
Se usa como healthcheck de un servicio `api` **opcional** en `docker-compose.yml`:

```bash
docker compose --profile api up -d --build        # API en contenedor, sin instalar Node
docker compose exec api node dist/load/load.cli.js   # carga inicial dentro del contenedor
```

## Estructura del repositorio

```
backend/    API NestJS (auth, products, catalog, load, health, common, docs = Swagger)
frontend/   Next.js + shadcn/ui: login, listado, detalle, formulario crear/editar, eliminar (sistema de diseño en frontend/README.md)
data/       productos.csv (fuente de la carga inicial)
ia/         Uso de IA: herramientas, prompts, planes y decisiones (README.md dentro)
docker-compose.yml, .env, .env.example
```

## Supuestos y decisiones

**Datos del CSV.** HU-01 pide cargar todas las filas, pero las reglas de negocio exigen UPC único de 12 dígitos,
categoría y subcategoría obligatorias y subcategoría perteneciente a la categoría. Ambas cosas no caben en la tabla
`products`, así que **las 120 filas se guardan crudas en `import_rows`** (nada se pierde) y solo las válidas pasan a
`products`: 109 cargadas, 1 fila idéntica repetida (Id 2), 10 rechazadas y 2 cargadas con aviso. Criterios:

- UPC: exactamente 12 dígitos tras `trim`. Se rechazan `4.24E+11`, `32871O122691` y `10433218194` (11 dígitos, cero inicial perdido; no se adivina). `010433218194` se conserva con su cero (se guarda como `BIGINT` y la API lo devuelve rellenado a 12).
- UPC repetido con datos distintos: gana la primera fila (la otra se rechaza). Fila idéntica: se cuenta como repetida.
- `Id` del CSV no es llave (el 2 y el 50 se repiten con productos distintos); no se guarda.
- Categorías y subcategorías en minúscula se normalizan a mayúsculas. La subcategoría pertenece a la categoría por la convención de prefijo del CSV (`LAC-LEC` ∈ `LAC`) y se verifica contra la BD. No hay nombres en el CSV: el nombre es el código.
- Se rechazan fechas imposibles (`2026-02-30`) o con otro formato (`15/03/2026 10:00`) y la fila con una coma sin comillas (10 columnas).
- Se cargan con aviso: descripción vacía (no es campo obligatorio) y `UpdatedDate` anterior a `DateAdded`.
- Recargar no pisa ediciones hechas desde la app: si el UPC ya existe, no se toca.

**Seguridad: se implementó lo que pide el PDF y estos son los riesgos conocidos.** Estarían fuera de lugar en producción:

- `GET /auth/login` envía usuario y contraseña en la URL (quedan en logs e historial). Lo seguro sería `POST`.
- El token **no expira** y el guard no comprueba que el usuario siga existiendo.
- El Front envía el `JWT_SECRET` (`NEXT_PUBLIC_`, queda visible en el bundle). **Mitigación aplicada:** la API solo acepta `X-Jwt-Secret` si es igual a su `JWT_SECRET`; así nadie forja un token de admin eligiendo su propio secreto. Aun así, quien lea el bundle conoce el secreto.
- Las contraseñas están **en claro** en la tabla `users` (soporte debe poder leerlas). Lo seguro sería hash o cifrado reversible con llave aparte.
- El token en el body de POST/PUT y la eliminación por `GET /products/:id/delete` (CSRF, prefetch). Se añadió `DELETE /products/:id` como alternativa correcta.
- Los errores 500 devuelven mensaje técnico, `detail` y `stack` (HU-02 CA10). Se controla con `EXPOSE_ERROR_DETAILS`.
- CORS abierto a cualquier origen, como pide el PDF. El login distingue «usuario no existe» de «contraseña incorrecta» (HU-03 CA2), lo que permite enumerar usuarios.

**Otras decisiones.**

- Crear y editar exigen `upcCode`, `categoryCode` y `subCategoryCode`; PATCH no es parcial por esa regla.
- El UPC duplicado se revisa en el Front (pide el listado completo, HU-02 CA5) **y** en la API (409) **y** con `UNIQUE` en la BD.
- El formulario muestra y envía `DateAdded`, `AddedBy`, `UpdatedDate` y `ModifiedBy` como campos de solo lectura. Si el cliente no los envía, la API usa la fecha actual y el usuario del token.
- Un manager que abre `/products/new` o `/edit` por URL es devuelto al listado; los permisos reales viven en la API.
- Versiones: se usa Nest 11 con Jest (no el Nest 12/Vitest que genera por defecto el CLI actual) porque HU-E1 pide Jest. Node 24 funciona; el PDF recomienda 20 o 22 LTS.
- Las migraciones corren al iniciar la API (`migrationsRun`). `pnpm run load` también las aplica.

## Uso de IA

Se usó Claude Code. El detalle (herramientas, prompts, planes, y qué se aceptó, modificó y descartó) está en [`ia/`](ia/README.md).
