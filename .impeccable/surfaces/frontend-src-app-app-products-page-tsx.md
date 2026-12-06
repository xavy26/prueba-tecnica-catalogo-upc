---
version: 1
slug: "frontend-src-app-app-products-page-tsx"
primary_target: "frontend/src/app/(app)/products/page.tsx"
related_targets: ["frontend/src/app/login/page.tsx","frontend/src/components/app-shell.tsx","frontend/src/components/product-form.tsx","frontend/src/app/(app)/products/[id]/page.tsx"]
---

# Surface brief: Catálogo de Productos UPC (frontend completo)

Mode: Operate. Visitors: personal de catálogo (admin) y supervisor (manager), escritorio de oficina, a veces móvil.

Scope: /login, /products, /products/new, /products/[id], /products/[id]/edit, AppShell, ConfirmDialog, avisos. Solo capa visual; la lógica, la API, los roles y las validaciones no cambian.

Constraints: tema claro únicamente, tokens preparados para un tema futuro; shadcn/ui + Tailwind 4; WCAG 2.2 AA; reduced motion; sin métricas ni gráficos nuevos.

## Direction contract

THESIS: La interfaz es la etiqueta de góndola del catálogo: un código UPC grande en cifras tabulares, descripción corta y una banda de color del departamento. Rechaza la tabla gris genérica de admin y la barra lateral con tarjetas de métricas.

OWN-WORLD: Fondo blanco frío, tinta casi negra, un único azul de acción. Cinco colores de departamento (BEB, LAC, LIM, PAN, SNK) solo como banda o chip de categoría, repetidos igual en lista, detalle y formulario; color reservado para categoría y estado, nunca decoración. Tipografía grotesca compacta con cifras tabulares para el UPC. Filas con regla fina, esquinas pequeñas, sin sombras de tarjeta.

STORY: La persona encuentra un producto en segundos por UPC o descripción, ve su departamento sin leer, y crea o corrige un registro sin errores de duplicado ni de categoría. El manager consulta sin ver acciones que no puede usar.

FIRST VIEWPORT: Barra superior fina con nombre, sesión y rol. Debajo, título del listado, buscador ancho y el botón primario "Nuevo producto" (solo admin) alineado a la derecha. Tabla densa: banda de departamento, UPC, descripción, subcategoría, acciones. En móvil, la tabla pasa a filas apiladas con la misma banda.

FORM: Etiqueta de góndola (posición 1 de la lista ordenada del sorteo), seed:2a73318ce4a36612. Firma: en el detalle el UPC se dibuja como código de barras UPC-A real a partir de sus 12 dígitos (solo visual). Eliminar queda aislado del resto de acciones y siempre pide confirmación.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
