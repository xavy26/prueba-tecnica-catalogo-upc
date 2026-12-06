# Graph Report - paquete_candidato  (2026-12-05)

## Corpus Check
- Corpus is ~20,075 words - fits in a single context window. You may not need a graph.

## Summary
- 513 nodes · 1093 edges · 24 communities (17 shown, 7 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.83)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Front: páginas, formulario y sesión
- Bootstrap y módulos Nest
- Auth, productos y filtros (API)
- Compose: db, api y adminer
- Fechas ISO, carga CSV y DTO
- Decoradores Auth y login DTO
- Riesgos y README raíz
- Plan por fases y auth
- Carga inicial (plan)
- Endpoints y seguridad (plan)
- Cierre y entrega
- Health (HU-E2)
- Plan e ia (raíz)
- Modelo de datos
- Prompts por fase
- Subagentes y errores de graphify
- Dependencias y Nest 11
- Front README y entorno
- Next 16 y prueba desde cero
- Desvío: búsqueda y paginación
- Duplicado de UPC en 3 capas
- Roles en la API
- Lint
- Sesión con useSyncExternalStore

## God Nodes (most connected - your core abstractions)
1. `SubCategory` - 21 edges
2. `ProductsService` - 20 edges
3. `ProductDto` - 18 edges
4. `Product` - 17 edges
5. `Prueba Tecnica - Catalogo de Productos UPC (PDF)` - 17 edges
6. `AuthService` - 15 edges
7. `ProductForm()` - 15 edges
8. `Category` - 14 edges
9. `useAuth()` - 13 edges
10. `btn()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Limite de entrega 10 p. m. El Salvador (04:00 UTC)` --semantically_similar_to--> `Limite de entrega 10:00 p. m. El Salvador`  [INFERRED] [semantically similar]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Filtro global de excepciones con detalle (EXPOSE_ERROR_DETAILS)` --implements--> `HU-02 Gestion de productos (CRUD)`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Fase 5 - Extras y cierre (HU-E1, HU-E2, README, ia/)` --implements--> `HU-E1 Pruebas automatizadas (Jest)`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Fase 5 - Extras y cierre (HU-E1, HU-E2, README, ia/)` --implements--> `README del proyecto y .env versionado`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Plan de implementacion - Catalogo de Productos UPC` --references--> `Prueba Tecnica - Catalogo de Productos UPC (PDF)`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf

## Import Cycles
- 2-file cycle: `backend/src/catalog/entities/category.entity.ts -> backend/src/catalog/entities/subcategory.entity.ts -> backend/src/catalog/entities/category.entity.ts`
- 2-file cycle: `backend/src/catalog/entities/subcategory.entity.ts -> backend/src/products/entities/product.entity.ts -> backend/src/catalog/entities/subcategory.entity.ts`

## Hyperedges (group relationships)
- **Historias de usuario obligatorias HU-01 a HU-04** — pruebatecnica_productos_upc_hu_01, pruebatecnica_productos_upc_hu_02, pruebatecnica_productos_upc_hu_03, pruebatecnica_productos_upc_hu_04 [EXTRACTED 1.00]
- **Fases del plan de implementacion (0-5)** — ia_planes_01_plan_implementacion_fase_0, ia_planes_01_plan_implementacion_fase_1, ia_planes_01_plan_implementacion_fase_2, ia_planes_01_plan_implementacion_fase_3, ia_planes_01_plan_implementacion_fase_4, ia_planes_01_plan_implementacion_fase_5 [EXTRACTED 1.00]
- **Flujo de autenticacion y autorizacion** — ia_planes_01_plan_implementacion_endpoint_auth_login, ia_planes_01_plan_implementacion_jwt_guard, ia_planes_01_plan_implementacion_roles_guard, pruebatecnica_productos_upc_header_x_jwt_secret [INFERRED 0.85]

## Communities (24 total, 7 thin omitted)

### Community 0 - "Front: páginas, formulario y sesión"
Cohesion: 0.07
Nodes (63): AppLayout(), EditProductPage(), ProductDetailPage(), NewProductPage(), ProductsPage(), geistMono, geistSans, metadata (+55 more)

### Community 1 - "Bootstrap y módulos Nest"
Cohesion: 0.05
Nodes (19): AppModule, AuthModule, CatalogController, CatalogModule, CatalogService, Category, SubCategory, CommonModule (+11 more)

### Community 2 - "Auth, productos y filtros (API)"
Cohesion: 0.06
Nodes (19): AuthController, AuthService, admin, build(), AuthPayload, ROLES, ROLES_KEY, auth (+11 more)

### Community 3 - "Compose: db, api y adminer"
Cohesion: 0.05
Nodes (46): container_name, depends_on, environment, image, ports, profiles, build, container_name (+38 more)

### Community 4 - "Fechas ISO, carga CSV y DTO"
Cohesion: 0.07
Nodes (16): IsIsoUtc(), IsIsoUtcConstraint, parseIsoUtc(), toIsoUtc(), CSV_HEADER, CsvLine, parseCsv(), RowOutcome (+8 more)

### Community 5 - "Decoradores Auth y login DTO"
Cohesion: 0.10
Nodes (7): Auth(), CurrentUser, LoginQueryDto, ProductDto, ProductResponse, ProductsController, ProductsService

### Community 6 - "Riesgos y README raíz"
Cohesion: 0.08
Nodes (27): Riesgo: token sin expiracion, Lo que no se hizo: hash, expiracion, login POST, pruebas Front, Desviacion: resumen de carga con newlyInserted, Extracto: el CSV no se puede cargar tal cual, Extracto: requisitos inseguros del PDF, Aceptado: X-Jwt-Secret igual a JWT_SECRET, Descartado: hashear contrasenas y alterar UNIQUE o reparar filas, Error IA: ON CONFLICT DO NOTHING consumia ids (+19 more)

### Community 7 - "Plan por fases y auth"
Cohesion: 0.24
Nodes (16): Ambiguedad resuelta: 401 vs 403, Fase 2 - Backend autenticacion (HU-03), Fase 3 - Backend productos y catalogo (HU-02/HU-04 API), Fase 4 - Frontend Next.js (HU-02/03/04 pantallas), Combos dependientes categoria-subcategoria (HU-E3 casi gratis), JwtGuard (HS256, Bearer o body.token), Riesgo: X-Jwt-Secret enviado por el Front, RolesGuard y decorador @Roles (+8 more)

### Community 8 - "Carga inicial (plan)"
Cohesion: 0.18
Nodes (12): POST /load (carga inicial), Fase 0 - Bootstrap, Fase 1 - Backend modelo y carga inicial (HU-01), Fechas ISO UTC sin milisegundos (timestamptz), Hallazgos CSV sucio (120 filas, 101-118), Id del CSV no es llave (Id 50 repetido), Idempotencia de la carga (upserts, transaccion), LoadService (csv-parse, normalizacion, validacion por fila) (+4 more)

### Community 9 - "Endpoints y seguridad (plan)"
Cohesion: 0.15
Nodes (14): 409 Conflict en UPC duplicado (API + UNIQUE en BD), CORS abierto (enableCors), Decisiones de seguridad del PDF y mitigaciones, GET /auth/login, GET /categories y /categories/:code/subcategories, CRUD /products (GET, POST, PUT/PATCH, delete), Endpoints de la API (:3000), Filtro global de excepciones con detalle (EXPOSE_ERROR_DETAILS) (+6 more)

### Community 10 - "Cierre y entrega"
Cohesion: 0.21
Nodes (14): Checklist final antes de las 10:00 p. m., GET /health (terminus), Fase 5 - Extras y cierre (HU-E1, HU-E2, README, ia/), Limite de entrega 10 p. m. El Salvador (04:00 UTC), Presupuesto de tiempo (que recortar primero), Prueba Tecnica - Catalogo de Productos UPC (PDF), Carpeta ia/ obligatoria (prompts, planes, README), Criterios de evaluacion (funcionalidad 30%, commits 15%, IA 15%...) (+6 more)

### Community 11 - "Health (HU-E2)"
Cohesion: 0.24
Nodes (3): HealthController, build(), HealthModule

### Community 12 - "Plan e ia (raíz)"
Cohesion: 0.29
Nodes (7): Plan de implementacion - Catalogo de Productos UPC, Estructura del repositorio (backend NestJS, frontend Next.js, ia, data), Mapa historia a tarea, Prompt 1 - Analisis y plan, Mensaje del equipo (stack, ia/, commits, entrega), Product Owner no tecnico (autor de las HU), Stack obligatorio NestJS + Next.js + PostgreSQL

### Community 13 - "Modelo de datos"
Cohesion: 0.53
Nodes (6): Modelo de datos PostgreSQL (migraciones TypeORM), Tabla categories, Tabla import_rows (staging), Tabla products (upc_code BIGINT UNIQUE), Tabla subcategories, Modelo conceptual Categoria 1-N SubCategoria 1-N Producto

### Community 14 - "Prompts por fase"
Cohesion: 0.67
Nodes (3): Instrucciones literales por fase (fases 0 a 5), Nota: Si global aceptó decisiones por defecto, Metodo: plan primero, una fase a la vez, verificar contra la realidad

### Community 15 - "Subagentes y errores de graphify"
Cohesion: 0.67
Nodes (3): Prompts de subagentes de graphify, Error IA: grafo a medias por guard de graphify, Herramientas de IA usadas

### Community 16 - "Dependencias y Nest 11"
Cohesion: 0.67
Nodes (3): Error IA: dependencias incompatibles con Nest 11, Decision Nest 11 con Jest y migrationsRun, Pruebas unitarias Jest HU-E1 (83)

## Knowledge Gaps
- **35 isolated node(s):** `Presupuesto de tiempo (que recortar primero)`, `GET /categories y /categories/:code/subcategories`, `Mapa historia a tarea`, `CORS abierto (enableCors)`, `Fase 0 - Bootstrap` (+30 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 176 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ProductDto` connect `Decoradores Auth y login DTO` to `Bootstrap y módulos Nest`, `Auth, productos y filtros (API)`, `Fechas ISO, carga CSV y DTO`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **What connects `Presupuesto de tiempo (que recortar primero)`, `GET /categories y /categories/:code/subcategories`, `Mapa historia a tarea` to the rest of the system?**
  _35 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Front: páginas, formulario y sesión` be split into smaller, more focused modules?**
  _Cohesion score 0.0652014652014652 - nodes in this community are weakly interconnected._
- **Why does `ProductsService` connect `Decoradores Auth y login DTO` to `Bootstrap y módulos Nest`, `Auth, productos y filtros (API)`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `Bootstrap y módulos Nest` be split into smaller, more focused modules?**
  _Cohesion score 0.050617283950617285 - nodes in this community are weakly interconnected._
- **Should `Auth, productos y filtros (API)` be split into smaller, more focused modules?**
  _Cohesion score 0.058747160012982795 - nodes in this community are weakly interconnected._
- **Should `Compose: db, api y adminer` be split into smaller, more focused modules?**
  _Cohesion score 0.04810360777058279 - nodes in this community are weakly interconnected._