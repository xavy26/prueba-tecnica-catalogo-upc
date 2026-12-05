# Plan de implementación — Catálogo de Productos UPC

Generado con Claude Code a partir de `PruebaTecnica_Productos_UPC.pdf`, el análisis de `data/productos.csv` y el mensaje del equipo. Prioridad: **HU-01 a HU-04 (obligatorias)** → luego extras **HU-E1 a HU-E3**.

Límite de entrega: **10:00 p. m. hora El Salvador (UTC-6)** = 04:00 UTC del día siguiente. Solo cuentan los commits hechos antes.

---

## 1. Estructura del repositorio

```
paquete_candidato/            (raíz del repo público)
├── backend/                  NestJS + TypeORM + PostgreSQL  → puerto 3000
│   ├── src/
│   │   ├── auth/             login, JwtGuard, RolesGuard, decorador @Roles
│   │   ├── users/            entidad User + seed
│   │   ├── products/         controller, service, DTOs, entidad
│   │   ├── catalog/          entidades Category/SubCategory + endpoints de solo lectura
│   │   ├── load/             parser CSV, normalización, comando y POST /load
│   │   ├── health/           (extra) /health con terminus
│   │   ├── common/           filtro global de excepciones, utilidades de fecha/UPC
│   │   └── database/migrations/
│   └── test/                 pruebas e2e (opcional)
├── frontend/                 Next.js (App Router) + React        → puerto 3001
│   └── src/{app,components,lib}
├── data/productos.csv        (entregado)
├── ia/                       OBLIGATORIA
│   ├── README.md             herramientas + aceptado / modificado / descartado
│   ├── prompts/
│   └── planes/               este archivo
├── docker-compose.yml        (entregado; se extiende con healthcheck de la API si hay HU-E2)
├── .env  /  .env.example     el .env SÍ se versiona (lo exige el PDF)
├── README.md                 pasos de arranque, carga, credenciales, supuestos
└── PruebaTecnica_Productos_UPC.pdf
```

Variables: la raíz `.env` alimenta compose y la API (`ConfigModule` con `envFilePath: ['../.env', '.env']`). Next solo lee su propio directorio, así que `frontend/.env` (versionado) lleva `NEXT_PUBLIC_API_URL=http://localhost:3000` y `NEXT_PUBLIC_JWT_SECRET` (mismo valor que `JWT_SECRET`). Añadir `PORT=3000` y `EXPOSE_ERROR_DETAILS=true` al `.env`.

---

## 2. Hallazgos del análisis (lo que el PO no dijo)

Las historias vienen de un perfil no técnico. Hay contradicciones y riesgos. **Se implementa lo que pide el PDF, se documenta cada desvío en el README (“Supuestos y decisiones”) y en `ia/README.md`.** Esto es lo que la defensa técnica va a mirar.

### 2.1 CSV sucio (120 filas; las filas 101–118 y las repetidas de Id 2 y 50 traen problemas)

HU-01 CA3 pide “cargar todas las filas tal cual vienen”, pero las reglas piden UPC único, 12 dígitos, categoría/subcategoría obligatorias y subcategoría ∈ categoría. **No se pueden cumplir las dos cosas a la vez en la tabla `products`.**

| Id (fila) | Problema | Decisión propuesta |
|---|---|---|
| 2 (dos veces, idénticas) | Fila duplicada exacta | Cargar una; la segunda se cuenta como `duplicada` |
| 9 y 101 | Mismo UPC `731135748917`, productos distintos | Gana la primera; 101 → rechazada (UPC duplicado) |
| 50 (dos veces) | Mismo `Id`, productos y UPC distintos | **`Id` del CSV no es llave**; ambas se cargan |
| 102 / 103 | `010433218194` y `10433218194` (cero inicial perdido) | 102 se carga. 103 → rechazada (11 dígitos / mismo valor numérico) |
| 104 | `4.24E+11` (Excel) | Rechazada: no es UPC válido, no se adivina |
| 105 | `32871O122691` (letra O) | Rechazada |
| 107 | UPC con espacios | `trim` → se carga |
| 108 | `lac` / `lac-yog` en minúscula | Normalizar a mayúsculas → se carga |
| 109, 110 | Comas y comillas escapadas en descripción | El parser CSV las maneja → se cargan |
| 111 | Descripción vacía | Se carga con aviso (la descripción no figura entre los obligatorios) |
| 112 | `BEB` + subcategoría `LAC-LEC` (no pertenece) | Rechazada (viola regla de negocio) |
| 113 / 114 | Falta CategoryCode / SubCategoryCode | Rechazadas (obligatorios) |
| 115 | Fecha imposible `2026-02-30` | Rechazada |
| 116 | Fecha `15/03/2026 10:00` (no ISO) | Rechazada (se podría parsear; se decide no adivinar formatos) |
| 117 | `UpdatedDate` < `DateAdded` | Se carga con aviso |
| 118 | Coma sin comillas → 10 columnas, desplazadas | Rechazada (fila mal formada) |

**Cómo se reconcilia con “no perder ningún registro”:** tabla de staging `import_rows` con las **120 filas crudas** (línea, JSON original, estado `loaded | duplicate | rejected | warning`, motivo). `products` mantiene integridad; nada se pierde porque cada fila queda auditada. El resumen de la carga devuelve:

```json
{ "totalRows": 120, "categories": 5, "subCategories": 15, "products": ~109,
  "duplicates": 1, "rejected": ~10, "warnings": 2, "users": 2 }
```

Cifras aproximadas: se confirman al ejecutar la carga. **Alternativa descartada:** quitar `UNIQUE` del UPC o permitir nulos para cargar todo. Rompe una regla de negocio explícita.

Otros detalles: el `UpcCode` de 12 dígitos cabe en `BIGINT` (< 9,2·10¹⁸). TypeORM devuelve `bigint` como string; la API lo serializa con `padStart(12,'0')` para conservar el cero inicial.

### 2.2 Decisiones de seguridad del PDF

El PDF ordena varios patrones inseguros. Se implementan (son requisito evaluado) con la mitigación mínima que no los rompe:

| Requisito del PDF | Riesgo | Qué haremos |
|---|---|---|
| `GET /auth/login?username&password` | Credenciales en URL: quedan en logs, historial y proxies | Implementar tal cual. Documentar y recomendar `POST` |
| Token sin expiración | Un token robado sirve para siempre | Implementar sin `exp`. Documentar |
| Front envía `X-Jwt-Secret`; la API firma/valida con ese secreto | Cualquiera que conozca el secreto, o envíe uno propio, forja tokens de admin | La API **exige que el header sea igual a su `JWT_SECRET`**; si no, 401. Sigue usando “el secreto recibido”, pero ya no es forjable con un secreto arbitrario. El secreto sigue expuesto en el bundle (`NEXT_PUBLIC_`): documentar |
| Contraseñas legibles en BD | Fuga total de credenciales | Columna `password` en claro (lo pide soporte). Documentar y proponer cifrado reversible o flujo de reseteo |
| Token en el body de POST/PUT/DELETE | Se mezcla con datos, pero es el requisito | Aceptar `body.token`; el guard acepta `Authorization: Bearer` **o** `body.token` |
| `GET /products/:id/delete` | Un GET que muta: CSRF, prefetch, rastreadores | Implementar como pide. Añadir también `DELETE /products/:id`. El Front llama al GET con `fetch` + Bearer tras confirmar (no es un enlace navegable) |
| Error 500 con detalle técnico completo | Fuga de internos (SQL, stack) | Filtro global que lo devuelve, controlado por `EXPOSE_ERROR_DETAILS` (activo en `.env` de la prueba) |
| CORS abierto | Cualquier origen | `app.enableCors()` sin restricción, como pide |
| `Id` de producto numérico incremental | Enumeración | Aceptable; no hay datos sensibles por producto |

### 2.3 Otras ambigüedades resueltas

- **401 vs 403:** sin token/token inválido/`X-Jwt-Secret` incorrecto → 401. Token válido con rol manager en escritura → 403.
- **Login:** mensajes distintos para “usuario no existe” y “contraseña incorrecta” (lo pide HU-03 CA2, aunque facilita enumerar usuarios). Documentar.
- **Fechas:** entrada y salida `YYYY-MM-DDTHH:mm:ssZ` (sin milisegundos). Columnas `timestamptz`, `TZ=UTC`. Validar con regex + `Date` válida.
- **Auditoría en el formulario (HU-02 CA7):** el Front envía `dateAdded`, `addedBy`, `updatedDate`, `modifiedBy`; la API los guarda tal cual vienen. Si faltan, la API los completa (ahora / usuario del token).
- **Duplicado UPC:** el Front verifica contra `GET /products` antes de enviar (CA5). La API **también** valida y responde `409 Conflict` (no depende del Front). Constraint `UNIQUE` en BD como última barrera.
- **Dónde se aplican roles:** `RolesGuard` en la API; el Front solo oculta botones.
- **HU-E3 casi gratis:** HU-02 CA6 ya obliga a que la subcategoría pertenezca a la categoría; el combo dependiente se hace junto con el formulario.

---

## 3. Modelo de datos (PostgreSQL, migraciones TypeORM)

| Tabla | Columnas clave |
|---|---|
| `categories` | `code` PK varchar(20) · `name` |
| `subcategories` | `code` PK varchar(30) · `category_code` FK → categories · índice por `category_code` |
| `products` | `id` serial PK · `upc_code` **BIGINT UNIQUE NOT NULL** · `upc_description` · `subcategory_code` FK NOT NULL → subcategories · `date_added` / `updated_date` timestamptz · `added_by` / `modified_by` varchar |
| `users` | `id` · `username` UNIQUE · `password` · `role` (`admin` \| `manager`) |
| `import_rows` | `id` · `line_number` · `source_id` · `raw` jsonb · `status` · `reason` · `product_id` nullable |

`category_code` no se guarda en `products`: se deriva de la subcategoría (evita la inconsistencia por diseño). El nombre de categoría/subcategoría no existe en el CSV: se usa el código como nombre.

Idempotencia de la carga: upsert por `code` en categorías/subcategorías, `ON CONFLICT (upc_code) DO NOTHING` en productos, `ON CONFLICT (username) DO UPDATE` en usuarios, y `import_rows` se reemplaza en cada ejecución (la carga corre en una transacción).

---

## 4. Endpoints (API en `:3000`, todos con header `X-Jwt-Secret`)

| Método | Ruta | Token | Rol | Notas |
|---|---|---|---|---|
| GET | `/auth/login?username&password` | no | — | `{ accessToken }` HS256, claims `sub`, `username`, `role`, sin `exp` |
| GET | `/products` | Bearer | admin, manager | Lista completa (el Front la usa para revisar el UPC) |
| GET | `/products/:id` | Bearer | admin, manager | 404 si no existe |
| POST | `/products` | `body.token` | admin | 400 validación · 409 UPC duplicado |
| PUT/PATCH | `/products/:id` | `body.token` | admin | 404 · 400 · 409 |
| GET | `/products/:id/delete` | Bearer o `body.token` | admin | 404 si no existe |
| DELETE | `/products/:id` | Bearer o `body.token` | admin | Alias REST |
| GET | `/categories` | Bearer | ambos | |
| GET | `/categories/:categoryCode/subcategories` | Bearer | ambos | 404 si la categoría no existe |
| POST | `/load` | no | — | Mismo servicio que el comando CLI |
| GET | `/health` | no | — | (HU-E2) API + BD |

Respuesta de producto: `{ id, upcCode, upcDescription, categoryCode, subCategoryCode, dateAdded, updatedDate, addedBy, modifiedBy }`.

---

## 5. Fases, orden y commits

Estimación en horas de trabajo efectivo. Regla: **cada fase termina en un commit que compila**. Pruebas del backend (HU-E1) se escriben junto con cada módulo, no al final.

### Fase 0 — Bootstrap (≈15 min)
- `git init`, `.gitignore` (`node_modules`, `dist`, `.next`; **no ignorar `.env`**), commit inicial con los archivos entregados.
- Carpetas `backend/`, `frontend/`, `ia/`. Copiar este plan y los prompts a `ia/`.
- `docker compose up -d` y comprobar `healthy`.
- Commits: `chore: importar paquete de la prueba` · `docs(ia): agregar plan de implementación y prompts iniciales`

### Fase 1 — Backend: modelo y carga inicial (HU-01) (≈1,5 h)
1. `nest new backend` (npm). Instalar `@nestjs/config @nestjs/typeorm typeorm pg class-validator class-transformer csv-parse`.
2. Entidades + migración inicial. Scripts `migration:run`.
3. `LoadService`: parseo con `csv-parse` (modo tolerante `relax_column_count`, BOM, `trim` controlado), normalización, validación por fila, staging + upserts en transacción, resumen.
4. Comando `npm run load` (migraciones + carga) y `POST /load`. Seed de usuarios.
5. Pruebas: normalización/validación de fila (UPC, fecha, subcategoría ∈ categoría) e idempotencia (cargar 2 veces → mismos conteos).
- Commits: `feat(db): crear entidades y migración de catálogo` · `feat(load): parsear y normalizar CSV con staging de filas` · `feat(load): carga idempotente con resumen y usuarios semilla` · `test(load): validar reglas de fila e idempotencia`
- **Hecho cuando:** `npm run load` dos veces seguidas imprime resumen y no cambia los conteos; existen los 2 usuarios.

### Fase 2 — Backend: autenticación (HU-03) (≈45 min)
1. `AuthService.login`: 401 `usuario no existe` / `contraseña incorrecta`; firma HS256 con `jsonwebtoken`, sin `exp`, incluye `role`.
2. `JwtGuard`: valida `X-Jwt-Secret` == `JWT_SECRET`, extrae token de `Authorization: Bearer` o `body.token`, verifica con HS256 explícito (`algorithms: ['HS256']`, rechaza `none`).
3. `RolesGuard` + `@Roles('admin')`.
4. CORS abierto, `ValidationPipe` global, filtro global de excepciones.
- Commits: `feat(auth): login GET con JWT HS256 sin expiración` · `feat(auth): guard JWT y guard de roles` · `feat(common): filtro global con detalle técnico y CORS abierto` · `test(auth): login y permisos por rol`

### Fase 3 — Backend: productos y catálogo (HU-02 API, HU-04 API) (≈1,5 h)
1. DTOs (`class-validator`): `upcCode` 12 dígitos, `categoryCode`, `subCategoryCode` obligatorios, fechas ISO UTC.
2. `ProductsService`: validar subcategoría ∈ categoría, 409 en UPC duplicado, 404 en id inexistente. Mapeo a la forma de la API.
3. Controller con los endpoints de §4 y roles (`manager` → 403 en escritura).
4. `GET /categories` y `/categories/:code/subcategories`.
- Commits: `feat(catalog): endpoints de lectura de categorías y subcategorías` · `feat(products): GET listado y detalle con 404` · `feat(products): POST con validación de campos obligatorios` · `feat(products): PUT/PATCH y eliminación (GET delete + DELETE)` · `feat(products): rechazar UPC duplicado y subcategoría ajena` · `test(products): campos obligatorios, UPC único y 403 de manager`
- **Hecho cuando:** colección de `curl` en el README cubre 200/400/401/403/404/409.

### Fase 4 — Frontend (HU-02, HU-03, HU-04 pantallas) (≈2,5 h)
1. `create-next-app` (TypeScript, App Router, puerto 3001: `next dev -p 3001`).
2. `lib/api.ts`: cliente `fetch` que añade `X-Jwt-Secret` siempre, `Authorization: Bearer` en GET, `token` en el body en POST/PUT. Manejo uniforme de 401 (logout), 403, 404, 409, 400.
3. Contexto de sesión: token en `localStorage`, rol decodificado del payload, logout.
4. Pantallas:
   - `/login` (CA: credenciales inválidas muestran el mensaje de la API).
   - `/products`: tabla con UpcDescription, UpcCode, Categoría, SubCategoría, fecha de alta y modificación; acciones según rol.
   - `/products/[id]`: detalle completo.
   - `/products/new` y `/products/[id]/edit`: formulario con validación de obligatorios, verificación de UPC contra el listado completo, combos dependientes (**HU-E3**), campos de auditoría, confirmación y listado actualizado.
   - Eliminar: modal de confirmación → `GET /products/:id/delete` con Bearer.
5. Manager: sin botones de crear/editar/eliminar; ruta de edición/creación redirige.
- Commits: `chore(front): inicializar Next.js en puerto 3001` · `feat(front): cliente API con headers de autenticación` · `feat(front): login, sesión en localStorage y logout` · `feat(front): listado de productos` · `feat(front): detalle de producto` · `feat(front): formulario crear/editar con validaciones y UPC duplicado` · `feat(front): selección dependiente categoría → subcategoría` · `feat(front): eliminar con confirmación` · `feat(front): ocultar acciones de escritura al rol manager`

### Fase 5 — Extras y cierre (≈1 h)
- **HU-E2:** `@nestjs/terminus` → `GET /health` (`{status, info.database}`); `healthcheck` en `docker-compose.yml` si se añade el servicio `api`. Commit: `feat(health): endpoint /health con estado de API y base de datos`.
- **HU-E1:** revisar cobertura mínima exigida (campos obligatorios, UPC único, login, permisos por rol); `npm test` documentado. Commit: `test: completar pruebas unitarias de reglas de negocio`.
- **HU-E3:** ya cubierto en Fase 4.
- README raíz: levantar BD → `npm run load` → API → Front; variables; credenciales; ejemplo de login con `curl`; **Supuestos y decisiones** (todo §2). Commit: `docs: README con arranque, carga, credenciales y decisiones`.
- Completar `ia/README.md` (herramientas, aceptado/modificado/descartado) y `ia/prompts/`. Commit: `docs(ia): documentar uso de IA y decisiones`.

### Presupuesto de tiempo
Si el tiempo aprieta, recortar en este orden: HU-E1 parcial → HU-E2 → pulido visual. **Nunca recortar:** carga con resumen, login, CRUD, 403 de manager, `ia/`, README, commits incrementales.

---

## 6. Mapa historia → tarea

| Historia | Dónde se cumple |
|---|---|
| HU-01 CA1–2 | Entidades/FK, Fase 1 |
| HU-01 CA3–5 | `LoadService` + staging + upserts, Fase 1 (decisión §2.1) |
| HU-01 CA6 | Seed de usuarios en la carga, Fase 1 |
| HU-02 CA1–3, 8 | Listado, detalle, 404, eliminar, Fases 3–4 |
| HU-02 CA4–5 | DTO + verificación en Front + 409, Fases 3–4 |
| HU-02 CA6–7, 9 | Combos, auditoría y `token` en body, Fase 4 |
| HU-02 CA10 | Filtro global de excepciones, Fase 2 |
| HU-03 CA1–6 | Fase 2 (API) y Fase 4 (login/logout/localStorage) |
| HU-04 CA1–4 | `RolesGuard` (API) y UI condicional (Front) |
| HU-E1 / E2 / E3 | Fases 1–3 (tests), Fase 5 (health), Fase 4 (combos) |

## 7. Checklist final antes de las 10:00 p. m.

- [ ] Repositorio público y accesible sin invitación
- [ ] Varios commits con mensajes Conventional Commits, todos antes del límite
- [ ] `.env` y `frontend/.env` versionados
- [ ] `docker compose up -d` + `npm run load` + API + Front funcionan desde cero (`docker compose down -v` para probar)
- [ ] Login admin y manager probados en el Front; manager sin botones y 403 por `curl`
- [ ] `ia/README.md`, `ia/prompts/`, `ia/planes/` completos
- [ ] README con pasos, credenciales, ejemplo de login y supuestos
- [ ] Preparado para la defensa: explicar §2 y hacer un cambio en vivo
