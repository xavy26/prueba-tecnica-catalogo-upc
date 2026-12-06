# Graph Report - paquete_candidato  (2026-12-05)

## Corpus Check
- 22 files · ~26,932 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 686 nodes · 1481 edges · 34 communities (26 shown, 8 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Front: páginas, formulario y sesión
- API: controladores y documentación Swagger
- Auth, guards y pruebas HTTP
- Compose: db, api y adminer
- Decoradores de respuesta Swagger
- Swagger: configuración y test de cobertura
- Productos: DTO y servicio
- Módulos Nest
- Plan por fases y extras
- Carga CSV: servicio y filas
- Uso de IA (ia/README)
- Productos y catálogo: módulos y entidades
- Productos: servicio y mapper
- Carga inicial y CSV sucio
- Decisiones aceptadas y errores Swagger
- Historias de usuario (HU-02/03/04)
- Errores de la IA detectados
- Subcategorías y entidades
- Desviaciones del plan
- Modificado y servicio api opcional
- Endpoints de la API
- Documentación Swagger/OpenAPI
- X-Jwt-Secret y credenciales
- LoadService
- Migración a pnpm
- Seguridad del PDF y mitigaciones
- Modelo de datos
- allowBuilds (pnpm)
- Front y variables de entorno
- Prompts por fase
- Prompts de subagentes
- Extracto: CSV sucio
- Extracto: instalación desde cero
- Extracto: requisitos inseguros

## God Nodes (most connected - your core abstractions)
1. `SubCategory` - 21 edges
2. `ProductsService` - 20 edges
3. `ProductDto` - 20 edges
4. `Product` - 17 edges
5. `Prueba Tecnica - Catalogo de Productos UPC (PDF)` - 17 edges
6. `ApiServerError()` - 17 edges
7. `AuthService` - 15 edges
8. `ProductForm()` - 15 edges
9. `Desviaciones entre el plan y lo entregado` - 15 edges
10. `Category` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Limite de entrega 10 p. m. El Salvador (04:00 UTC)` --semantically_similar_to--> `Limite de entrega 10:00 p. m. El Salvador`  [INFERRED] [semantically similar]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Filtro global de excepciones con detalle (EXPOSE_ERROR_DETAILS)` --implements--> `HU-02 Gestion de productos (CRUD)`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `X-Jwt-Secret solo aceptado si es igual a JWT_SECRET` --rationale_for--> `Header X-Jwt-Secret`  [INFERRED]
  ia/README.md → PruebaTecnica_Productos_UPC.pdf
- `Riesgo: X-Jwt-Secret enviado por el Front` --references--> `Header X-Jwt-Secret`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `CRUD /products (GET, POST, PUT/PATCH, delete)` --implements--> `HU-02 Gestion de productos (CRUD)`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf

## Import Cycles
- 2-file cycle: `backend/src/catalog/entities/category.entity.ts -> backend/src/catalog/entities/subcategory.entity.ts -> backend/src/catalog/entities/category.entity.ts`
- 2-file cycle: `backend/src/catalog/entities/subcategory.entity.ts -> backend/src/products/entities/product.entity.ts -> backend/src/catalog/entities/subcategory.entity.ts`

## Hyperedges (group relationships)
- **Historias de usuario obligatorias HU-01 a HU-04** — pruebatecnica_productos_upc_hu_01, pruebatecnica_productos_upc_hu_02, pruebatecnica_productos_upc_hu_03, pruebatecnica_productos_upc_hu_04 [EXTRACTED 1.00]
- **Fases del plan de implementacion (0-5)** — ia_planes_01_plan_implementacion_fase_0, ia_planes_01_plan_implementacion_fase_1, ia_planes_01_plan_implementacion_fase_2, ia_planes_01_plan_implementacion_fase_3, ia_planes_01_plan_implementacion_fase_4, ia_planes_01_plan_implementacion_fase_5 [EXTRACTED 1.00]
- **Documentación Swagger: /docs, /docs-json, /docs-yaml** — readme_docs_swagger_ui, readme_docs_json, readme_docs_yaml [EXTRACTED 1.00]
- **Errores de la IA al documentar con Swagger** — ia_readme_error_swagger_get_login_borrado, ia_readme_error_openapi_health_invalido, ia_readme_error_swagger_header_duplicado [EXTRACTED 1.00]
- **Flujo de autenticacion y autorizacion** — ia_planes_01_plan_implementacion_endpoint_auth_login, ia_planes_01_plan_implementacion_jwt_guard, ia_planes_01_plan_implementacion_roles_guard, pruebatecnica_productos_upc_header_x_jwt_secret [INFERRED 0.85]
- **Cambio npm a pnpm registrado en README, ia/README y plan de desviaciones** — readme_pnpm, ia_readme_npm_a_pnpm, ia_planes_02_desviaciones_del_plan_gestor_de_paquetes [INFERRED 0.85]

## Communities (34 total, 8 thin omitted)

### Community 0 - "Front: páginas, formulario y sesión"
Cohesion: 0.07
Nodes (63): AppLayout(), EditProductPage(), ProductDetailPage(), NewProductPage(), ProductsPage(), geistMono, geistSans, metadata (+55 more)

### Community 1 - "API: controladores y documentación Swagger"
Cohesion: 0.05
Nodes (41): AuthController, Auth(), CurrentUser, LoginQueryDto, LoginResponseDto, CategoryResponseDto, SubCategoryResponseDto, ApiUnauthorizedLogin() (+33 more)

### Community 2 - "Auth, guards y pruebas HTTP"
Cohesion: 0.07
Nodes (18): AuthService, admin, build(), AuthPayload, ROLES, ROLES_KEY, auth, AuthenticatedRequest (+10 more)

### Community 3 - "Compose: db, api y adminer"
Cohesion: 0.05
Nodes (46): container_name, depends_on, environment, image, ports, profiles, build, container_name (+38 more)

### Community 4 - "Decoradores de respuesta Swagger"
Cohesion: 0.12
Nodes (11): CatalogController, ApiBadRequestMixed(), ApiConflict(), ApiForbiddenForManager(), ApiInvalidId(), ApiNotFound(), ApiServerError(), ApiUnauthorized() (+3 more)

### Community 5 - "Swagger: configuración y test de cobertura"
Cohesion: 0.06
Nodes (20): BEARER, JWT_SECRET, buildOpenApiConfig(), createOpenApiDocument(), DESCRIPTION, OPENAPI_JSON_PATH, OPENAPI_YAML_PATH, packageVersion() (+12 more)

### Community 6 - "Productos: DTO y servicio"
Cohesion: 0.09
Nodes (7): IsIsoUtc(), IsIsoUtcConstraint, ProductDto, base, ProductResponse, toProductResponse(), ProductsService

### Community 7 - "Módulos Nest"
Cohesion: 0.11
Nodes (7): AppModule, CatalogModule, CommonModule, InitialSchema1700000000000, HealthModule, LoadModule, ProductsModule

### Community 8 - "Plan por fases y extras"
Cohesion: 0.15
Nodes (20): Plan de implementacion - Catalogo de Productos UPC, Checklist final antes de las 10:00 p. m., GET /health (terminus), Estructura del repositorio (backend NestJS, frontend Next.js, ia, data), Fase 5 - Extras y cierre (HU-E1, HU-E2, README, ia/), Limite de entrega 10 p. m. El Salvador (04:00 UTC), Mapa historia a tarea, Presupuesto de tiempo (que recortar primero) (+12 more)

### Community 9 - "Carga CSV: servicio y filas"
Cohesion: 0.16
Nodes (10): CSV_HEADER, CsvLine, parseCsv(), RowOutcome, sameProduct(), ok, validateRow(), ValidRow (+2 more)

### Community 10 - "Uso de IA (ia/README)"
Cohesion: 0.12
Nodes (18): Uso de IA en esta prueba (ia/README), Descartado: cifrar o hashear contraseñas, Claude Code (VS Code, Claude Sonnet 5.5), Cómo se trabajó (plan primero, una fase a la vez, verificar contra la realidad, instalación desde cero), Tabla Descartado, contexto/GRAPH_REPORT.md, graphify (árbol de contexto del repositorio), Herramientas de IA usadas (+10 more)

### Community 11 - "Productos y catálogo: módulos y entidades"
Cohesion: 0.22
Nodes (3): AuthModule, CatalogService, Category

### Community 12 - "Productos: servicio y mapper"
Cohesion: 0.19
Nodes (7): parseIsoUtc(), toIsoUtc(), Product, build(), dto, stored(), user

### Community 13 - "Carga inicial y CSV sucio"
Cohesion: 0.17
Nodes (13): POST /load (carga inicial), Fase 0 - Bootstrap, Fase 1 - Backend modelo y carga inicial (HU-01), Fechas ISO UTC sin milisegundos (timestamptz), Hallazgos CSV sucio (120 filas, 101-118), Id del CSV no es llave (Id 50 repetido), Idempotencia de la carga (upserts, transaccion), LoadService (csv-parse, normalizacion, validacion por fila) (+5 more)

### Community 14 - "Decisiones aceptadas y errores Swagger"
Cohesion: 0.13
Nodes (16): No se hizo: hash de contraseñas, expiración de tokens, login por POST, pruebas automáticas del Front, Desviación: Nest 11 con Jest, Tabla Aceptado, Documentación de Next 16 en node_modules, Duplicado de UPC en tres capas, Error IA (Swagger): header X-Jwt-Secret duplicado en el login de Swagger UI, @nestjs/cli@11: Nest 11, CommonJS, Jest, Implementar patrones inseguros exigidos por el PDF y documentarlos (+8 more)

### Community 15 - "Historias de usuario (HU-02/03/04)"
Cohesion: 0.26
Nodes (15): Ambiguedad resuelta: 401 vs 403, Fase 2 - Backend autenticacion (HU-03), Fase 3 - Backend productos y catalogo (HU-02/HU-04 API), Fase 4 - Frontend Next.js (HU-02/03/04 pantallas), Combos dependientes categoria-subcategoria (HU-E3 casi gratis), JwtGuard (HS256, Bearer o body.token), Riesgo: X-Jwt-Secret enviado por el Front, RolesGuard y decorador @Roles (+7 more)

### Community 16 - "Errores de la IA detectados"
Cohesion: 0.15
Nodes (13): Error IA: npm i instaló @nestjs/config 12 y typeorm 1.x incompatibles con Nest 11, Error IA: guard de graphify dejó el grafo a medias (380 vs 470 nodos), Error IA: lint no ejecutado en fases 1 y 2 (12 errores no-unsafe), Error IA: campo faltante devolvía tres mensajes mezclados, Error IA: aviso de instant navigation de Next 16 y tres problemas derivados, Error IA: ON CONFLICT DO NOTHING consumía ids de la secuencia, Error IA (Swagger): OpenAPI inválido en /health por @HealthCheck de terminus, Error: curl de verificación creó el producto 138 en la BD de desarrollo (+5 more)

### Community 18 - "Desviaciones del plan"
Cohesion: 0.18
Nodes (12): Desviaciones entre el plan y lo entregado, 01-plan-implementacion.md (referencia), Desviación: aviso verde temporal tras guardar o eliminar, Desviación: búsqueda y paginación añadidas (15 por página), Estados de import_rows: loaded, duplicate, rejected, warning, Desviación: fase 4 más larga que 2,5 h, Desviación: pruebas (83 pruebas con JWT, filtro de errores, CSV y HTTP real), Desviación: resumen de la carga con newlyInserted, totals, rejections, warningDetails (+4 more)

### Community 19 - "Modificado y servicio api opcional"
Cohesion: 0.20
Nodes (10): Desviación: /health con servicio api opcional en compose, Campos de auditoría de solo lectura pero enviados, Tabla Modificado, Convención de prefijo de subcategoría más verificación en BD, PUT y PATCH exigen los 3 campos obligatorios, Servicio api de compose opcional (--profile api) con healthcheck /health, useSyncExternalStore (lib/session.ts) en vez de localStorage en useEffect, Servicio api opcional (docker compose --profile api) (+2 more)

### Community 20 - "Endpoints de la API"
Cohesion: 0.22
Nodes (9): 409 Conflict en UPC duplicado (API + UNIQUE en BD), GET /auth/login, GET /categories y /categories/:code/subcategories, CRUD /products (GET, POST, PUT/PATCH, delete), Endpoints de la API (:3000), Riesgo: credenciales en URL (GET login), Riesgo: GET que muta (GET /products/:id/delete), Endpoints esperados (login, products, categories, load) (+1 more)

### Community 21 - "Documentación Swagger/OpenAPI"
Cohesion: 0.31
Nodes (9): Desviación: documentación Swagger/OpenAPI en /docs con test de cobertura, Error IA (Swagger): decorador @Get('login') borrado al editar, Swagger con decoradores explícitos de @nestjs/swagger, /docs-json (OpenAPI en JSON), /docs (Swagger UI con Try it out y Authorize), /docs-yaml (OpenAPI en YAML), Pruebas HU-E1 (162 pruebas Jest), Documentación Swagger / OpenAPI (+1 more)

### Community 22 - "X-Jwt-Secret y credenciales"
Cohesion: 0.31
Nodes (9): Desviación: eliminar con token en Authorization, GET delete se mantiene y se añade DELETE /products/:id, Header X-Jwt-Secret, Credenciales de prueba (admin y manager), Eliminar: GET /products/:id/delete y DELETE /products/:id, Ejemplo de login y uso con curl, Tabla de endpoints de la API, Rol admin (consultar, crear, editar, eliminar) (+1 more)

### Community 24 - "Migración a pnpm"
Cohesion: 0.32
Nodes (8): Desviación: gestor de paquetes npm a pnpm, Cambio de npm a pnpm, Catálogo de Productos UPC (README raíz), pnpm como gestor de paquetes (corepack, packageManager), Puesta en marcha desde cero, Requisitos (Node 20+, pnpm, Docker Compose v2, puertos 5432/3000/3001), Stack: PostgreSQL 16 + NestJS 11/TypeORM + Next.js 16/Tailwind, Variables de entorno (.env versionado)

### Community 25 - "Seguridad del PDF y mitigaciones"
Cohesion: 0.29
Nodes (7): CORS abierto (enableCors), Decisiones de seguridad del PDF y mitigaciones, Filtro global de excepciones con detalle (EXPOSE_ERROR_DETAILS), Riesgo: contrasenas legibles en BD, Riesgo: token sin expiracion, Tabla users (admin | manager), Autenticacion JWT HS256 sin expiracion

### Community 26 - "Modelo de datos"
Cohesion: 0.53
Nodes (6): Modelo de datos PostgreSQL (migraciones TypeORM), Tabla categories, Tabla import_rows (staging), Tabla products (upc_code BIGINT UNIQUE), Tabla subcategories, Modelo conceptual Categoria 1-N SubCategoria 1-N Producto

### Community 27 - "allowBuilds (pnpm)"
Cohesion: 0.50
Nodes (3): allowBuilds, @parcel/watcher, @scarf/scarf

## Ambiguous Edges - Review These
- `Pruebas HU-E1 (162 pruebas Jest)` → `Desviación: pruebas (83 pruebas con JWT, filtro de errores, CSV y HTTP real)`  [AMBIGUOUS]
  ia/planes/02-desviaciones-del-plan.md · relation: conceptually_related_to

## Knowledge Gaps
- **51 isolated node(s):** `GET /categories y /categories/:code/subcategories`, `CORS abierto (enableCors)`, `Variables de entorno del Front (frontend/.env versionado)`, `Frontend Next.js App Router + Tailwind (puerto 3001)`, `Nota: Si global aceptó decisiones por defecto` (+46 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 246 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Header X-Jwt-Secret` connect `X-Jwt-Secret y credenciales` to `Migración a pnpm`, `Documentación Swagger/OpenAPI`, `Decisiones aceptadas y errores Swagger`, `Historias de usuario (HU-02/03/04)`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **What connects `GET /categories y /categories/:code/subcategories`, `CORS abierto (enableCors)`, `Variables de entorno del Front (frontend/.env versionado)` to the rest of the system?**
  _51 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Front: páginas, formulario y sesión` be split into smaller, more focused modules?**
  _Cohesion score 0.0652014652014652 - nodes in this community are weakly interconnected._
- **Why does `HU-03 Autenticacion` connect `Historias de usuario (HU-02/03/04)` to `Plan por fases y extras`, `Seguridad del PDF y mitigaciones`, `Endpoints de la API`, `X-Jwt-Secret y credenciales`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `API: controladores y documentación Swagger` be split into smaller, more focused modules?**
  _Cohesion score 0.05081081081081081 - nodes in this community are weakly interconnected._
- **Why does `ProductDto` connect `Productos: DTO y servicio` to `API: controladores y documentación Swagger`, `Decoradores de respuesta Swagger`, `Productos: servicio y mapper`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Pruebas HU-E1 (162 pruebas Jest)` and `Desviación: pruebas (83 pruebas con JWT, filtro de errores, CSV y HTTP real)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._