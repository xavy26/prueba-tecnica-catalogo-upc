# Graph Report - paquete_candidato  (2026-12-05)

## Corpus Check
- Corpus is ~16,729 words - fits in a single context window. You may not need a graph.

## Summary
- 470 nodes · 1057 edges · 17 communities (16 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Auth, productos y filtros (API)
- Bootstrap y módulos Nest
- Fechas ISO y carga CSV
- Decoradores Auth y DTO de login
- Front: páginas y formulario
- Validador ISO y DTO de producto
- Front: layout y estilos
- Compose: db y adminer
- Cierre y entrega
- Endpoints
- Plan e ia (raíz)
- Seguridad y riesgos
- Modelo de datos
- Plan por fases y auth
- Carga inicial (plan)
- Decisiones: Nest 11 y versiones
- READMEs y decisiones de IA

## God Nodes (most connected - your core abstractions)
1. `SubCategory` - 21 edges
2. `ProductsService` - 20 edges
3. `ProductDto` - 18 edges
4. `Product` - 17 edges
5. `Prueba Tecnica - Catalogo de Productos UPC (PDF)` - 17 edges
6. `AuthService` - 15 edges
7. `ProductForm()` - 15 edges
8. `useAuth()` - 15 edges
9. `btn()` - 15 edges
10. `Category` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Limite de entrega 10 p. m. El Salvador (04:00 UTC)` --semantically_similar_to--> `Limite de entrega 10:00 p. m. El Salvador`  [INFERRED] [semantically similar]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Filtro global de excepciones con detalle (EXPOSE_ERROR_DETAILS)` --implements--> `HU-02 Gestion de productos (CRUD)`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Fase 5 - Extras y cierre (HU-E1, HU-E2, README, ia/)` --implements--> `HU-E1 Pruebas automatizadas (Jest)`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Fase 5 - Extras y cierre (HU-E1, HU-E2, README, ia/)` --implements--> `README del proyecto y .env versionado`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Prueba Tecnica - Catalogo de Productos UPC (PDF)` --references--> `Plan de implementacion - Catalogo de Productos UPC`  [EXTRACTED]
  PruebaTecnica_Productos_UPC.pdf → ia/planes/01-plan-implementacion.md

## Import Cycles
- 2-file cycle: `backend/src/catalog/entities/category.entity.ts -> backend/src/catalog/entities/subcategory.entity.ts -> backend/src/catalog/entities/category.entity.ts`
- 2-file cycle: `backend/src/catalog/entities/subcategory.entity.ts -> backend/src/products/entities/product.entity.ts -> backend/src/catalog/entities/subcategory.entity.ts`

## Hyperedges (group relationships)
- **Historias de usuario obligatorias HU-01 a HU-04** — pruebatecnica_productos_upc_hu_01, pruebatecnica_productos_upc_hu_02, pruebatecnica_productos_upc_hu_03, pruebatecnica_productos_upc_hu_04 [EXTRACTED 1.00]
- **Fases del plan de implementacion (0-5)** — ia_planes_01_plan_implementacion_fase_0, ia_planes_01_plan_implementacion_fase_1, ia_planes_01_plan_implementacion_fase_2, ia_planes_01_plan_implementacion_fase_3, ia_planes_01_plan_implementacion_fase_4, ia_planes_01_plan_implementacion_fase_5 [EXTRACTED 1.00]
- **Flujo de autenticacion y autorizacion** — ia_planes_01_plan_implementacion_endpoint_auth_login, ia_planes_01_plan_implementacion_jwt_guard, ia_planes_01_plan_implementacion_roles_guard, pruebatecnica_productos_upc_header_x_jwt_secret [INFERRED 0.85]

## Communities (17 total, 1 thin omitted)

### Community 1 - "Auth, productos y filtros (API)"
Cohesion: 0.06
Nodes (18): AuthController, JwtGuard, AllExceptionsFilter, AuthService, RolesGuard, User, AuthPayload, AuthenticatedRequest (+10 more)

### Community 2 - "Bootstrap y módulos Nest"
Cohesion: 0.06
Nodes (16): CatalogController, SubCategory, Product, AppModule, AuthModule, CatalogModule, CatalogService, Category (+8 more)

### Community 3 - "Fechas ISO y carga CSV"
Cohesion: 0.07
Nodes (16): LoadService, LoadController, ImportRow, CsvLine, RowOutcome, ValidRow, ImportStatus, LoadSummary (+8 more)

### Community 4 - "Decoradores Auth y DTO de login"
Cohesion: 0.10
Nodes (8): ProductsController, LoginQueryDto, ProductDto, ProductResponse, ProductsService, Auth(), toProductResponse(), CurrentUser

### Community 0 - "Front: páginas y formulario"
Cohesion: 0.08
Nodes (57): Errors, FieldName, Props, AuthContextValue, FlashContextValue, Variant, ApiError, RequestOptions (+49 more)

### Community 9 - "Validador ISO y DTO de producto"
Cohesion: 0.19
Nodes (3): IsIsoUtcConstraint, IsIsoUtc(), base

### Community 12 - "Front: layout y estilos"
Cohesion: 0.29
Nodes (6): RootLayout(), FlashProvider(), Providers(), geistMono, geistSans, metadata

### Community 5 - "Compose: db y adminer"
Cohesion: 0.06
Nodes (31): container_name, depends_on, environment, image, ports, profiles, condition, container_name (+23 more)

### Community 10 - "Cierre y entrega"
Cohesion: 0.21
Nodes (14): Checklist final antes de las 10:00 p. m., GET /health (terminus), Fase 5 - Extras y cierre (HU-E1, HU-E2, README, ia/), Limite de entrega 10 p. m. El Salvador (04:00 UTC), Presupuesto de tiempo (que recortar primero), Carpeta ia/ obligatoria (prompts, planes, README), Criterios de evaluacion (funcionalidad 30%, commits 15%, IA 15%...), Historial de commits incremental (Conventional Commits) (+6 more)

### Community 11 - "Endpoints"
Cohesion: 0.22
Nodes (9): 409 Conflict en UPC duplicado (API + UNIQUE en BD), GET /auth/login, GET /categories y /categories/:code/subcategories, CRUD /products (GET, POST, PUT/PATCH, delete), Endpoints de la API (:3000), Riesgo: credenciales en URL (GET login), Riesgo: GET que muta (GET /products/:id/delete), Endpoints esperados (login, products, categories, load) (+1 more)

### Community 13 - "Plan e ia (raíz)"
Cohesion: 0.29
Nodes (7): Estructura del repositorio (backend NestJS, frontend Next.js, ia, data), Mapa historia a tarea, Mensaje del equipo (stack, ia/, commits, entrega), Product Owner no tecnico (autor de las HU), Stack obligatorio NestJS + Next.js + PostgreSQL, Plan de implementacion - Catalogo de Productos UPC, Prompt 1 - Analisis y plan

### Community 14 - "Seguridad y riesgos"
Cohesion: 0.29
Nodes (7): CORS abierto (enableCors), Decisiones de seguridad del PDF y mitigaciones, Filtro global de excepciones con detalle (EXPOSE_ERROR_DETAILS), Riesgo: contrasenas legibles en BD, Riesgo: token sin expiracion, Tabla users (admin | manager), Autenticacion JWT HS256 sin expiracion

### Community 15 - "Modelo de datos"
Cohesion: 0.53
Nodes (6): Modelo de datos PostgreSQL (migraciones TypeORM), Tabla categories, Tabla import_rows (staging), Tabla products (upc_code BIGINT UNIQUE), Tabla subcategories, Modelo conceptual Categoria 1-N SubCategoria 1-N Producto

### Community 7 - "Plan por fases y auth"
Cohesion: 0.24
Nodes (16): Ambiguedad resuelta: 401 vs 403, Fase 2 - Backend autenticacion (HU-03), Fase 3 - Backend productos y catalogo (HU-02/HU-04 API), Fase 4 - Frontend Next.js (HU-02/03/04 pantallas), Combos dependientes categoria-subcategoria (HU-E3 casi gratis), JwtGuard (HS256, Bearer o body.token), Riesgo: X-Jwt-Secret enviado por el Front, RolesGuard y decorador @Roles (+8 more)

### Community 8 - "Carga inicial (plan)"
Cohesion: 0.18
Nodes (12): POST /load (carga inicial), Fase 0 - Bootstrap, Fase 1 - Backend modelo y carga inicial (HU-01), Fechas ISO UTC sin milisegundos (timestamptz), Hallazgos CSV sucio (120 filas, 101-118), Id del CSV no es llave (Id 50 repetido), Idempotencia de la carga (upserts, transaccion), LoadService (csv-parse, normalizacion, validacion por fila) (+4 more)

### Community 6 - "READMEs y decisiones de IA"
Cohesion: 0.10
Nodes (25): Variables de entorno del Front (frontend/.env versionado), Decision campos de auditoria del formulario: solo lectura, Decision carga del CSV sucio (staging, pendiente), Decision editar: PUT y PATCH exigen 3 campos obligatorios, Decision eliminacion GET /products/:id/delete: aceptado con matiz, Decision lint corregido en fase 3, Decision pertenencia subcategoria a categoria (prefijo), Decision resultado de la carga: aceptado (109/1/10) (+17 more)

## Knowledge Gaps
- **20 isolated node(s):** `Presupuesto de tiempo (que recortar primero)`, `GET /categories y /categories/:code/subcategories`, `Mapa historia a tarea`, `CORS abierto (enableCors)`, `Fase 0 - Bootstrap` (+15 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 151 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SubCategory` connect `Bootstrap y módulos Nest` to `Fechas ISO y carga CSV`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **What connects `Presupuesto de tiempo (que recortar primero)`, `GET /categories y /categories/:code/subcategories`, `Mapa historia a tarea` to the rest of the system?**
  _20 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Auth, productos y filtros (API)` be split into smaller, more focused modules?**
  _Cohesion score 0.060833902939166094 - nodes in this community are weakly interconnected._
- **Why does `ProductDto` connect `Decoradores Auth y DTO de login` to `Validador ISO y DTO de producto`, `Bootstrap y módulos Nest`, `Auth, productos y filtros (API)`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `Bootstrap y módulos Nest` be split into smaller, more focused modules?**
  _Cohesion score 0.05839727195225917 - nodes in this community are weakly interconnected._
- **Why does `ProductsService` connect `Decoradores Auth y DTO de login` to `Auth, productos y filtros (API)`, `Bootstrap y módulos Nest`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `Fechas ISO y carga CSV` be split into smaller, more focused modules?**
  _Cohesion score 0.07399577167019028 - nodes in this community are weakly interconnected._