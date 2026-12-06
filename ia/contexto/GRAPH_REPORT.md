# Graph Report - paquete_candidato  (2026-12-05)

## Corpus Check
- 5 files · ~20,179 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 561 nodes · 1179 edges · 28 communities (20 shown, 8 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Front: páginas, formulario y sesión
- Bootstrap y módulos Nest
- Auth, productos y filtros (API)
- Compose: db, api y adminer
- Fechas ISO, carga CSV y DTO
- Productos: servicio y controlador
- Plan por fases y extras
- README raíz y puesta en marcha
- Uso de IA (ia/README)
- Carga inicial y CSV sucio
- Historias de usuario (HU-02/03/04)
- Decisiones aceptadas y riesgos
- Auth: controlador y login DTO
- Health (HU-E2)
- Desviaciones del plan
- Endpoints y reglas de negocio
- Modificado y servicio api opcional
- Descartado y errores de la IA
- Seguridad del PDF y mitigaciones
- X-Jwt-Secret y eliminar
- Modelo de datos
- Migración a pnpm (allowBuilds)
- Front y variables de entorno
- Prompts por fase
- Prompts de subagentes
- Extracto: CSV sucio
- Extracto: instalación desde cero
- Extracto: requisitos inseguros

## God Nodes (most connected - your core abstractions)
1. `SubCategory` - 21 edges
2. `ProductsService` - 20 edges
3. `ProductDto` - 18 edges
4. `Product` - 17 edges
5. `Prueba Tecnica - Catalogo de Productos UPC (PDF)` - 17 edges
6. `AuthService` - 15 edges
7. `ProductForm()` - 15 edges
8. `Category` - 14 edges
9. `Desviaciones entre el plan y lo entregado` - 14 edges
10. `useAuth()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Limite de entrega 10 p. m. El Salvador (04:00 UTC)` --semantically_similar_to--> `Limite de entrega 10:00 p. m. El Salvador`  [INFERRED] [semantically similar]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Filtro global de excepciones con detalle (EXPOSE_ERROR_DETAILS)` --implements--> `HU-02 Gestion de productos (CRUD)`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Fase 5 - Extras y cierre (HU-E1, HU-E2, README, ia/)` --implements--> `HU-E1 Pruebas automatizadas (Jest)`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Fase 5 - Extras y cierre (HU-E1, HU-E2, README, ia/)` --implements--> `README del proyecto y .env versionado`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Modelo de datos PostgreSQL (migraciones TypeORM)` --implements--> `Modelo conceptual Categoria 1-N SubCategoria 1-N Producto`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf

## Import Cycles
- 2-file cycle: `backend/src/catalog/entities/category.entity.ts -> backend/src/catalog/entities/subcategory.entity.ts -> backend/src/catalog/entities/category.entity.ts`
- 2-file cycle: `backend/src/catalog/entities/subcategory.entity.ts -> backend/src/products/entities/product.entity.ts -> backend/src/catalog/entities/subcategory.entity.ts`

## Hyperedges (group relationships)
- **Historias de usuario obligatorias HU-01 a HU-04** — pruebatecnica_productos_upc_hu_01, pruebatecnica_productos_upc_hu_02, pruebatecnica_productos_upc_hu_03, pruebatecnica_productos_upc_hu_04 [EXTRACTED 1.00]
- **Fases del plan de implementacion (0-5)** — ia_planes_01_plan_implementacion_fase_0, ia_planes_01_plan_implementacion_fase_1, ia_planes_01_plan_implementacion_fase_2, ia_planes_01_plan_implementacion_fase_3, ia_planes_01_plan_implementacion_fase_4, ia_planes_01_plan_implementacion_fase_5 [EXTRACTED 1.00]
- **Migración npm a pnpm documentada en tres lugares** — readme_pnpm, ia_readme_modificado_pnpm, ia_planes_02_desviaciones_del_plan_gestor_de_paquetes [EXTRACTED 1.00]
- **Flujo de autenticacion y autorizacion** — ia_planes_01_plan_implementacion_endpoint_auth_login, ia_planes_01_plan_implementacion_jwt_guard, ia_planes_01_plan_implementacion_roles_guard, pruebatecnica_productos_upc_header_x_jwt_secret [INFERRED 0.85]
- **Diseño de carga del CSV: staging, criterios y resumen idempotente** — readme_import_rows, readme_criterios_csv, readme_carga_inicial_hu_01, ia_planes_02_desviaciones_del_plan_resumen_carga [INFERRED 0.85]
- **Riesgos de seguridad exigidos por el PDF: implementados, documentados y no resueltos** — readme_riesgos_de_seguridad, ia_readme_aceptado_patrones_inseguros, ia_readme_sin_resolver, ia_planes_02_desviaciones_del_plan_no_se_hizo [INFERRED 0.85]

## Communities (28 total, 8 thin omitted)

### Community 0 - "Front: páginas, formulario y sesión"
Cohesion: 0.07
Nodes (63): AppLayout(), EditProductPage(), ProductDetailPage(), NewProductPage(), ProductsPage(), geistMono, geistSans, metadata (+55 more)

### Community 1 - "Bootstrap y módulos Nest"
Cohesion: 0.05
Nodes (21): AppModule, AuthModule, CatalogController, CatalogModule, CatalogService, Category, SubCategory, InitialSchema1700000000000 (+13 more)

### Community 2 - "Auth, productos y filtros (API)"
Cohesion: 0.06
Nodes (16): AuthService, admin, build(), AuthPayload, ROLES, ROLES_KEY, auth, AuthenticatedRequest (+8 more)

### Community 3 - "Compose: db, api y adminer"
Cohesion: 0.05
Nodes (46): container_name, depends_on, environment, image, ports, profiles, build, container_name (+38 more)

### Community 4 - "Fechas ISO, carga CSV y DTO"
Cohesion: 0.07
Nodes (16): IsIsoUtc(), IsIsoUtcConstraint, parseIsoUtc(), toIsoUtc(), CSV_HEADER, CsvLine, parseCsv(), RowOutcome (+8 more)

### Community 5 - "Productos: servicio y controlador"
Cohesion: 0.12
Nodes (6): Auth(), CurrentUser, ProductDto, ProductResponse, ProductsController, ProductsService

### Community 6 - "Plan por fases y extras"
Cohesion: 0.15
Nodes (20): Plan de implementacion - Catalogo de Productos UPC, Checklist final antes de las 10:00 p. m., GET /health (terminus), Estructura del repositorio (backend NestJS, frontend Next.js, ia, data), Fase 5 - Extras y cierre (HU-E1, HU-E2, README, ia/), Limite de entrega 10 p. m. El Salvador (04:00 UTC), Mapa historia a tarea, Presupuesto de tiempo (que recortar primero) (+12 more)

### Community 7 - "README raíz y puesta en marcha"
Cohesion: 0.16
Nodes (18): Desviación: gestor de paquetes npm a pnpm, Desviación: 83 pruebas Jest (JWT alg=none, filtro de errores, CSV, supertest), Aceptado: roles en la API (RolesGuard), Modificado: npm reemplazado por pnpm, README raíz: Catálogo de Productos UPC, Carga inicial (HU-01) idempotente, Credenciales de prueba (admin y manager), docker-compose.yml (db PostgreSQL, servicio api opcional) (+10 more)

### Community 8 - "Uso de IA (ia/README)"
Cohesion: 0.13
Nodes (17): ia/README: Uso de IA en esta prueba, Claude Code (VS Code, Claude Sonnet 5.5), Cómo se trabajó (plan primero, fases, verificar contra la realidad), Error: guard de graphify dejó estado a medias (380 vs 470 nodos), Error: lint no ejecutado en fases 1 y 2 (12 errores no-unsafe), Error: campo faltante devolvía tres mensajes mezclados, Error: Next 16 instant navigation y tres problemas nuevos tras corregirlo, Error: ON CONFLICT DO NOTHING consumía ids de secuencia (+9 more)

### Community 9 - "Carga inicial y CSV sucio"
Cohesion: 0.17
Nodes (13): POST /load (carga inicial), Fase 0 - Bootstrap, Fase 1 - Backend modelo y carga inicial (HU-01), Fechas ISO UTC sin milisegundos (timestamptz), Hallazgos CSV sucio (120 filas, 101-118), Id del CSV no es llave (Id 50 repetido), Idempotencia de la carga (upserts, transaccion), LoadService (csv-parse, normalizacion, validacion por fila) (+5 more)

### Community 10 - "Historias de usuario (HU-02/03/04)"
Cohesion: 0.26
Nodes (15): Ambiguedad resuelta: 401 vs 403, Fase 2 - Backend autenticacion (HU-03), Fase 3 - Backend productos y catalogo (HU-02/HU-04 API), Fase 4 - Frontend Next.js (HU-02/03/04 pantallas), Combos dependientes categoria-subcategoria (HU-E3 casi gratis), JwtGuard (HS256, Bearer o body.token), Riesgo: X-Jwt-Secret enviado por el Front, RolesGuard y decorador @Roles (+7 more)

### Community 11 - "Decisiones aceptadas y riesgos"
Cohesion: 0.18
Nodes (13): Estado de filas en import_rows (loaded, duplicate, rejected, warning), sin cambio, No se hizo: hash de contraseñas, expiración de tokens, login por POST, pruebas del Front, Aceptado (tabla), Aceptado: leer documentación de Next 16 en node_modules, Aceptado: implementar patrones inseguros del PDF y documentarlos, Aceptado: staging de 120 filas en import_rows, Aceptado: duplicado de UPC en tres capas, Lo que sigue sin resolver (+5 more)

### Community 13 - "Health (HU-E2)"
Cohesion: 0.24
Nodes (3): HealthController, build(), HealthModule

### Community 14 - "Desviaciones del plan"
Cohesion: 0.22
Nodes (10): Desviaciones entre el plan y lo entregado, Desviación: aviso verde temporal + listado recargado, Desviación: búsqueda y paginación (15 por página) añadidas, 01-plan-implementacion.md (plan original), Desviación: Fase 4 más larga que 2,5 h, Desviación: resumen de la carga con newlyInserted, totals, rejections, warningDetails, Desviación: subcategorías ~15 estimadas vs 17 reales, Documentos de ia/ (planes, prompts, contexto) (+2 more)

### Community 15 - "Endpoints y reglas de negocio"
Cohesion: 0.22
Nodes (9): 409 Conflict en UPC duplicado (API + UNIQUE en BD), GET /auth/login, GET /categories y /categories/:code/subcategories, CRUD /products (GET, POST, PUT/PATCH, delete), Endpoints de la API (:3000), Riesgo: credenciales en URL (GET login), Riesgo: GET que muta (GET /products/:id/delete), Endpoints esperados (login, products, categories, load) (+1 more)

### Community 16 - "Modificado y servicio api opcional"
Cohesion: 0.25
Nodes (8): Desviación: /health con terminus y servicio api opcional, Desviación: Nest 11 con Jest, Modificado (tabla), Modificado: servicio api opcional (--profile api) con healthcheck /health, Modificado: auditoría del formulario de solo lectura, Modificado: nest new Nest 12/Vitest a Nest 11 + Jest, Modificado: PUT y PATCH exigen los 3 campos obligatorios, Modificado: useSyncExternalStore en lib/session.ts

### Community 17 - "Descartado y errores de la IA"
Cohesion: 0.25
Nodes (8): Descartado (tabla), Descartado: cifrar o hashear contraseñas, Descartado: inferir categoría por mayoría de pares, Descartado: versionar el script de Playwright, Descartado: quitar UNIQUE del UPC o permitir nulos, Descartado: reparar filas dudosas del CSV, Error: registro falso de propuesta por mayoría de pares, Modificado: convención de prefijo para subcategoría (LAC-LEC en LAC)

### Community 18 - "Seguridad del PDF y mitigaciones"
Cohesion: 0.29
Nodes (7): CORS abierto (enableCors), Decisiones de seguridad del PDF y mitigaciones, Filtro global de excepciones con detalle (EXPOSE_ERROR_DETAILS), Riesgo: contrasenas legibles en BD, Riesgo: token sin expiracion, Tabla users (admin | manager), Autenticacion JWT HS256 sin expiracion

### Community 19 - "X-Jwt-Secret y eliminar"
Cohesion: 0.29
Nodes (7): Desviación: eliminar con token en Authorization, Aceptado: X-Jwt-Secret solo si es igual a JWT_SECRET, Modificado: GET delete se mantiene y se añade DELETE, Header X-Jwt-Secret, Eliminar: GET /products/:id/delete y DELETE /products/:id, Ejemplo de login y uso con curl, Variables de entorno (.env versionado)

### Community 20 - "Modelo de datos"
Cohesion: 0.53
Nodes (6): Modelo de datos PostgreSQL (migraciones TypeORM), Tabla categories, Tabla import_rows (staging), Tabla products (upc_code BIGINT UNIQUE), Tabla subcategories, Modelo conceptual Categoria 1-N SubCategoria 1-N Producto

## Knowledge Gaps
- **38 isolated node(s):** `Presupuesto de tiempo (que recortar primero)`, `Mapa historia a tarea`, `Variables de entorno del Front (frontend/.env versionado)`, `Frontend Next.js App Router + Tailwind (puerto 3001)`, `Fase 0 - Bootstrap` (+33 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 181 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Header X-Jwt-Secret` connect `X-Jwt-Secret y eliminar` to `Historias de usuario (HU-02/03/04)`, `Decisiones aceptadas y riesgos`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **What connects `Presupuesto de tiempo (que recortar primero)`, `Mapa historia a tarea`, `Variables de entorno del Front (frontend/.env versionado)` to the rest of the system?**
  _38 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Front: páginas, formulario y sesión` be split into smaller, more focused modules?**
  _Cohesion score 0.0652014652014652 - nodes in this community are weakly interconnected._
- **Why does `HU-03 Autenticacion` connect `Historias de usuario (HU-02/03/04)` to `Seguridad del PDF y mitigaciones`, `X-Jwt-Secret y eliminar`, `Plan por fases y extras`, `Endpoints y reglas de negocio`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `Bootstrap y módulos Nest` be split into smaller, more focused modules?**
  _Cohesion score 0.050187265917602995 - nodes in this community are weakly interconnected._
- **Why does `ia/README: Uso de IA en esta prueba` connect `Uso de IA (ia/README)` to `README raíz y puesta en marcha`, `Decisiones aceptadas y riesgos`, `Desviaciones del plan`, `Modificado y servicio api opcional`, `Descartado y errores de la IA`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `Auth, productos y filtros (API)` be split into smaller, more focused modules?**
  _Cohesion score 0.06393442622950819 - nodes in this community are weakly interconnected._