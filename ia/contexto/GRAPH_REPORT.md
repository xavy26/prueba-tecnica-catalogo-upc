# Graph Report - paquete_candidato  (2026-12-05)

## Corpus Check
- 33 files · ~33,586 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 736 nodes · 1653 edges · 43 communities (33 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Auth service y módulo
- Auth controller y DTOs
- Decoradores Swagger
- Docker y entorno
- Validación y DTO de producto
- Controladores y seguridad API
- Layout raíz y estilos
- Formulario de producto
- Detalle y confirmación
- Sistema de diseño: componentes
- Plan de implementación
- Catálogo (módulo y servicio)
- Listado de productos
- Decisiones y fases del plan
- AppModule y migración
- Login y portada
- Etiqueta de categoría y alertas
- Auth y frontend en el plan
- Parser del CSV
- Uso de IA: README
- Desviaciones del plan
- Errores de IA y rediseño
- Editar, crear y AdminOnly
- Aceptado y pendiente
- Subcategorías y repositorios
- Paleta y principios de diseño
- Contexto de producto
- App shell y toast
- Endpoints de la API
- Servicio de carga
- Entidad Product
- Fechas ISO y mapper
- Entidad ImportRow
- Decisiones de seguridad
- Modelo de datos
- Pruebas de productos
- Config pnpm
- README del Front
- Prompts por fase
- Prompts de subagentes
- Extracto: CSV
- Extracto: instalación
- Extracto: requisitos inseguros

## God Nodes (most connected - your core abstractions)
1. `SubCategory` - 21 edges
2. `ProductDto` - 20 edges
3. `ProductsService` - 20 edges
4. `Design System: Catálogo de Productos UPC` - 19 edges
5. `ProductsPage()` - 18 edges
6. `Button()` - 18 edges
7. `Product` - 17 edges
8. `ApiServerError()` - 17 edges
9. `Prueba Tecnica - Catalogo de Productos UPC (PDF)` - 17 edges
10. `ProductForm()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Limite de entrega 10 p. m. El Salvador (04:00 UTC)` --semantically_similar_to--> `Limite de entrega 10:00 p. m. El Salvador`  [INFERRED] [semantically similar]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Filtro global de excepciones con detalle (EXPOSE_ERROR_DETAILS)` --implements--> `HU-02 Gestion de productos (CRUD)`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Fechas ISO UTC sin milisegundos (timestamptz)` --references--> `data/productos.csv (columnas y fuente oficial)`  [INFERRED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Idempotencia de la carga (upserts, transaccion)` --implements--> `HU-01 Estructura del catalogo y carga inicial`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf
- `Riesgo: X-Jwt-Secret enviado por el Front` --references--> `Header X-Jwt-Secret`  [EXTRACTED]
  ia/planes/01-plan-implementacion.md → PruebaTecnica_Productos_UPC.pdf

## Import Cycles
- 2-file cycle: `backend/src/catalog/entities/subcategory.entity.ts -> backend/src/products/entities/product.entity.ts -> backend/src/catalog/entities/subcategory.entity.ts`
- 2-file cycle: `backend/src/catalog/entities/category.entity.ts -> backend/src/catalog/entities/subcategory.entity.ts -> backend/src/catalog/entities/category.entity.ts`

## Hyperedges (group relationships)
- **Historias de usuario obligatorias HU-01 a HU-04** — pruebatecnica_productos_upc_hu_01, pruebatecnica_productos_upc_hu_02, pruebatecnica_productos_upc_hu_03, pruebatecnica_productos_upc_hu_04 [EXTRACTED 1.00]
- **Fases del plan de implementacion (0-5)** — ia_planes_01_plan_implementacion_fase_0, ia_planes_01_plan_implementacion_fase_1, ia_planes_01_plan_implementacion_fase_2, ia_planes_01_plan_implementacion_fase_3, ia_planes_01_plan_implementacion_fase_4, ia_planes_01_plan_implementacion_fase_5 [EXTRACTED 1.00]
- **Flujo de autenticacion y autorizacion** — ia_planes_01_plan_implementacion_endpoint_auth_login, ia_planes_01_plan_implementacion_jwt_guard, ia_planes_01_plan_implementacion_roles_guard, pruebatecnica_productos_upc_header_x_jwt_secret [INFERRED 0.85]
- **Cambio npm a pnpm registrado en README, ia/README y plan de desviaciones** — ia_planes_02_desviaciones_del_plan_gestor_de_paquetes [INFERRED 0.85]
- **Reglas de uso de color: acción, categoría y destructivo** — design_one_action_blue_rule, design_category_only_rule, design_red_is_destructive_rule [EXTRACTED 1.00]
- **Conjunto de documentos del rediseño visual (brief, DESIGN, PRODUCT)** — impeccable_surfaces_frontend_src_app_app_products_page_tsx_surface_brief, design_design_system, product_product [INFERRED 0.85]
- **Bitácora de decisiones de IA: aceptado, modificado, descartado** — ia_readme_aceptado, ia_readme_modificado, ia_readme_descartado [EXTRACTED 1.00]

## Communities (43 total, 10 thin omitted)

### Community 0 - "Auth service y módulo"
Cohesion: 0.07
Nodes (18): AuthService, admin, build(), AuthPayload, ROLES, ROLES_KEY, auth, AuthenticatedRequest (+10 more)

### Community 1 - "Auth controller y DTOs"
Cohesion: 0.05
Nodes (34): Auth(), CurrentUser, LoginQueryDto, LoginResponseDto, CategoryResponseDto, SubCategoryResponseDto, BASE_URL, curl() (+26 more)

### Community 2 - "Decoradores Swagger"
Cohesion: 0.08
Nodes (20): CatalogController, ApiBadRequestMixed(), ApiConflict(), ApiForbiddenForManager(), ApiInvalidId(), ApiNotFound(), ApiServerError(), ApiUnauthorized() (+12 more)

### Community 3 - "Docker y entorno"
Cohesion: 0.05
Nodes (46): container_name, depends_on, environment, image, ports, profiles, build, container_name (+38 more)

### Community 4 - "Validación y DTO de producto"
Cohesion: 0.09
Nodes (6): IsIsoUtc(), IsIsoUtcConstraint, ProductDto, base, ProductResponse, ProductsService

### Community 5 - "Controladores y seguridad API"
Cohesion: 0.07
Nodes (19): AuthController, BEARER, JWT_SECRET, buildOpenApiConfig(), createOpenApiDocument(), DESCRIPTION, OPENAPI_JSON_PATH, OPENAPI_YAML_PATH (+11 more)

### Community 6 - "Layout raíz y estilos"
Cohesion: 0.12
Nodes (21): archivo, metadata, RootLayout(), AuthContext, AuthContextValue, AuthProvider(), FlashContext, FlashContextValue (+13 more)

### Community 7 - "Formulario de producto"
Cohesion: 0.14
Nodes (19): Errors, FIELD_NAMES, FieldName, fieldOf(), focusFirstInvalid(), onSubmit(), Props, validate() (+11 more)

### Community 8 - "Detalle y confirmación"
Cohesion: 0.20
Nodes (17): ProductDetailPage(), ConfirmDialog(), BackLink(), AlertDialog(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter() (+9 more)

### Community 9 - "Sistema de diseño: componentes"
Cohesion: 0.13
Nodes (20): The 16px Input Rule, Alerts and toast, Banda de departamento, The Category Only Rule, Category tag (CategoryTag), Código de barras UPC-A en SVG (solo visual), Colores de departamento (BEB, LAC, LIM, PAN, SNK, Otro), Design System: Catálogo de Productos UPC (+12 more)

### Community 10 - "Plan de implementación"
Cohesion: 0.15
Nodes (20): Plan de implementacion - Catalogo de Productos UPC, Checklist final antes de las 10:00 p. m., GET /health (terminus), Estructura del repositorio (backend NestJS, frontend Next.js, ia, data), Fase 5 - Extras y cierre (HU-E1, HU-E2, README, ia/), Limite de entrega 10 p. m. El Salvador (04:00 UTC), Mapa historia a tarea, Presupuesto de tiempo (que recortar primero) (+12 more)

### Community 11 - "Catálogo (módulo y servicio)"
Cohesion: 0.22
Nodes (3): AuthModule, CatalogService, Category

### Community 12 - "Listado de productos"
Cohesion: 0.24
Nodes (11): ProductsPage(), RowTarget(), PageHeader(), Table(), TableBody(), TableCell(), TableHead(), TableHeader() (+3 more)

### Community 13 - "Decisiones y fases del plan"
Cohesion: 0.17
Nodes (13): POST /load (carga inicial), Fase 0 - Bootstrap, Fase 1 - Backend modelo y carga inicial (HU-01), Fechas ISO UTC sin milisegundos (timestamptz), Hallazgos CSV sucio (120 filas, 101-118), Id del CSV no es llave (Id 50 repetido), Idempotencia de la carga (upserts, transaccion), LoadService (csv-parse, normalizacion, validacion por fila) (+5 more)

### Community 14 - "AppModule y migración"
Cohesion: 0.15
Nodes (5): AppModule, CatalogModule, InitialSchema1700000000000, LoadModule, ProductsModule

### Community 15 - "Login y portada"
Cohesion: 0.25
Nodes (8): DEPARTMENTS, LoginPage(), TEST_USERS, Home(), Field(), useAuth(), Input(), Label()

### Community 16 - "Etiqueta de categoría y alertas"
Cohesion: 0.18
Nodes (7): CategoryTag(), deptOf(), KNOWN, alertVariants, icons, badgeVariants, NativeSelect()

### Community 17 - "Auth y frontend en el plan"
Cohesion: 0.26
Nodes (15): Ambiguedad resuelta: 401 vs 403, Fase 2 - Backend autenticacion (HU-03), Fase 3 - Backend productos y catalogo (HU-02/HU-04 API), Fase 4 - Frontend Next.js (HU-02/03/04 pantallas), Combos dependientes categoria-subcategoria (HU-E3 casi gratis), JwtGuard (HS256, Bearer o body.token), Riesgo: X-Jwt-Secret enviado por el Front, RolesGuard y decorador @Roles (+7 more)

### Community 18 - "Parser del CSV"
Cohesion: 0.23
Nodes (9): CSV_HEADER, CsvLine, parseCsv(), RowOutcome, sameProduct(), ok, validateRow(), ValidRow (+1 more)

### Community 19 - "Uso de IA: README"
Cohesion: 0.18
Nodes (14): Buttons (primary, outline, destructive), Cómo se trabajó (plan primero, una fase a la vez, verificar contra la realidad), Descartado, Documentos (planes, prompts, GRAPH_REPORT), Modificado, Uso de IA en esta prueba, README: Catálogo de Productos UPC, Estructura del repositorio (+6 more)

### Community 20 - "Desviaciones del plan"
Cohesion: 0.14
Nodes (14): Desviaciones entre el plan y lo entregado, 01-plan-implementacion.md (referencia), Desviación: aviso verde temporal tras guardar o eliminar, Desviación: búsqueda y paginación añadidas (15 por página), Desviación: documentación Swagger/OpenAPI en /docs con test de cobertura, Desviación: eliminar con token en Authorization, Desviación: gestor de paquetes npm a pnpm, Desviación: /health con servicio api opcional en compose (+6 more)

### Community 21 - "Errores de IA y rediseño"
Cohesion: 0.15
Nodes (13): Errores de la IA detectados y corregidos, graphify (árbol de contexto del repositorio), Herramientas (Claude Code, graphify, Playwright, impeccable, axe-core), Skills de rediseño (impeccable, ui-ux-pro-max, emil-design-eng, shadcn CLI), Error: outline-none dejaba el foco invisible en Tailwind 4, Constraints: tema claro, shadcn/ui + Tailwind 4, WCAG 2.2 AA, FINISH: revisión final, veredicto, DESIGN.md y procedencia de rasters, FIRST VIEWPORT: barra fina, buscador, Nuevo producto, tabla densa (+5 more)

### Community 22 - "Editar, crear y AdminOnly"
Cohesion: 0.36
Nodes (7): EditProductPage(), NewProductPage(), AdminOnly(), ProductForm(), useFlash(), Alert(), Skeleton()

### Community 23 - "Aceptado y pendiente"
Cohesion: 0.20
Nodes (11): Estados de import_rows: loaded, duplicate, rejected, warning, No se hizo: hash de contraseñas, expiración de tokens, login por POST, pruebas automáticas del Front, Desviación: resumen de la carga con newlyInserted, totals, rejections, warningDetails, Aceptado, Lo que sigue sin resolver, Operating Context (rutas, JWT, confirmación, formulario), Header X-Jwt-Secret, Carga inicial (HU-01) (+3 more)

### Community 25 - "Paleta y principios de diseño"
Cohesion: 0.20
Nodes (10): Azul de Acción #1d4ed8, Colors (paleta fría casi neutra), Colores de estado (Rojo Alerta, Verde Éxito), Creative North Star: La Etiqueta de Góndola, Neutrales (Fondo Frío, Tinta, Regla), The One Action Blue Rule, The Red Is Destructive Rule, OWN-WORLD: fondo frío, tinta, un azul, cinco colores de departamento (+2 more)

### Community 26 - "Contexto de producto"
Cohesion: 0.22
Nodes (10): Do's and Don'ts, Brand Commitments: «Catálogo UPC», Capabilities and Constraints (Next.js 16, Tailwind 4, tema claro), Evidence on Hand: 109 productos, 5 categorías, 17 subcategorías, Product (PRODUCT.md), Product Principles, Rol manager: lo que no puede hacer no aparece, Users: admin y manager (+2 more)

### Community 27 - "App shell y toast"
Cohesion: 0.36
Nodes (7): AppLayout(), AppShell(), ContentFallback(), FlashToast(), RoleBadge(), Badge(), Role

### Community 28 - "Endpoints de la API"
Cohesion: 0.22
Nodes (9): 409 Conflict en UPC duplicado (API + UNIQUE en BD), GET /auth/login, GET /categories y /categories/:code/subcategories, CRUD /products (GET, POST, PUT/PATCH, delete), Endpoints de la API (:3000), Riesgo: credenciales en URL (GET login), Riesgo: GET que muta (GET /products/:id/delete), Endpoints esperados (login, products, categories, load) (+1 more)

### Community 31 - "Fechas ISO y mapper"
Cohesion: 0.62
Nodes (3): parseIsoUtc(), toIsoUtc(), toProductResponse()

### Community 33 - "Decisiones de seguridad"
Cohesion: 0.29
Nodes (7): CORS abierto (enableCors), Decisiones de seguridad del PDF y mitigaciones, Filtro global de excepciones con detalle (EXPOSE_ERROR_DETAILS), Riesgo: contrasenas legibles en BD, Riesgo: token sin expiracion, Tabla users (admin | manager), Autenticacion JWT HS256 sin expiracion

### Community 34 - "Modelo de datos"
Cohesion: 0.53
Nodes (6): Modelo de datos PostgreSQL (migraciones TypeORM), Tabla categories, Tabla import_rows (staging), Tabla products (upc_code BIGINT UNIQUE), Tabla subcategories, Modelo conceptual Categoria 1-N SubCategoria 1-N Producto

### Community 35 - "Pruebas de productos"
Cohesion: 0.50
Nodes (4): build(), dto, stored(), user

### Community 36 - "Config pnpm"
Cohesion: 0.50
Nodes (3): allowBuilds, @parcel/watcher, @scarf/scarf

## Ambiguous Edges - Review These
- `Desviación: pruebas (83 pruebas con JWT, filtro de errores, CSV y HTTP real)` → `Pruebas (HU-E1, Jest)`  [AMBIGUOUS]
  ia/planes/02-desviaciones-del-plan.md · relation: conceptually_related_to

## Knowledge Gaps
- **39 isolated node(s):** `Fase 0 - Bootstrap`, `Fechas ISO UTC sin milisegundos (timestamptz)`, `Id del CSV no es llave (Id 50 repetido)`, `Resumen de carga (totalRows, products, duplicates, rejected, warnings)`, `Desviación: Nest 11 con Jest` (+34 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 239 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Header X-Jwt-Secret` connect `Aceptado y pendiente` to `Auth y frontend en el plan`, `Desviaciones del plan`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **What connects `Fase 0 - Bootstrap`, `Fechas ISO UTC sin milisegundos (timestamptz)`, `Id del CSV no es llave (Id 50 repetido)` to the rest of the system?**
  _39 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Auth service y módulo` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `HU-03 Autenticacion` connect `Auth y frontend en el plan` to `Decisiones de seguridad`, `Plan de implementación`, `Endpoints de la API`, `Aceptado y pendiente`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `Auth controller y DTOs` be split into smaller, more focused modules?**
  _Cohesion score 0.05179982440737489 - nodes in this community are weakly interconnected._
- **Why does `ProductDto` connect `Validación y DTO de producto` to `Auth controller y DTOs`, `Decoradores Swagger`, `Pruebas de productos`, `Fechas ISO y mapper`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Desviación: pruebas (83 pruebas con JWT, filtro de errores, CSV y HTTP real)` and `Pruebas (HU-E1, Jest)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._