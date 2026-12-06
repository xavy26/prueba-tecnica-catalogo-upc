# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Personal de catálogo de una empresa de consumo masivo, con rol **admin** (crea, edita y elimina productos), y un supervisor con rol **manager** (solo consulta). Trabajan sobre todo en un escritorio de oficina, con sesiones repetitivas de búsqueda y mantenimiento de registros, y a veces consultan desde el móvil. Confirmado por la persona que encarga el rediseño.

## Product Purpose
Catálogo de Productos UPC: lista, consulta y mantiene productos identificados por un código UPC de 12 dígitos, organizados en categorías y subcategorías. El éxito es encontrar un producto en segundos y crear o corregir un registro sin errores de código duplicado ni de categoría.

## Positioning
Herramienta interna de mantenimiento de catálogo, no un panel de métricas: la tabla de productos y el formulario son el producto.

## Operating Context
- Rutas: `/login`, `/products` (listado con búsqueda y paginación), `/products/new`, `/products/[id]` (detalle), `/products/[id]/edit`.
- Sesión por JWT en `localStorage`; el rol sale del token. El manager no ve crear, editar ni eliminar; si llega por URL se le devuelve al listado con un aviso.
- Eliminar siempre pide confirmación. Los avisos de éxito se muestran tras crear, editar y eliminar.
- Formulario: UPC de 12 dígitos único, categoría y subcategoría dependientes, campos de auditoría de solo lectura que se envían tal como se ven.
- El Front envía `X-Jwt-Secret` en cada petición; es un requisito del enunciado de la prueba técnica.

## Capabilities and Constraints
- Stack existente: Next.js 16 (App Router, React 19, `cacheComponents`), Tailwind CSS 4, TypeScript, pnpm. Sin componentes de terceros hasta este rediseño.
- Tema claro. Modo oscuro descartado por ahora (confirmado); los tokens deben permitir añadirlo después.
- Idioma de la interfaz: español. Los nombres de campo de la API (`UpcCode`, `UpcDescription`, `DateAdded`…) aparecen en las etiquetas porque el enunciado los usa.
- Prohibido tocar lógica de negocio, contratos de la API, autenticación, roles, validaciones y flujos de navegación.

## Brand Commitments
Nombre visible: «Catálogo de Productos UPC» / «Catálogo UPC». Sin logotipo ni marca previos; la identidad visual es una decisión del rediseño.

## Evidence on Hand
109 productos reales cargados desde `data/productos.csv` en 5 categorías y 17 subcategorías (BEB, LAC, LIM, PAN, SNK). Usuarios de prueba: `admin@prueba.local` / `manager@prueba.local`. No hay capturas, métricas de uso ni testimonios.

## Product Principles
1. La tabla y el formulario mandan: todo lo demás es marco.
2. Un error nunca se pierde: aparece junto al campo que lo causó y dice cómo arreglarlo.
3. El rol se nota sin estorbar: lo que el manager no puede hacer no aparece, no se deshabilita.
4. Rápido de operar con teclado y legible en pantallas pequeñas.

## Accessibility & Inclusion
WCAG 2.2 AA: contraste, foco visible, etiquetas en todos los campos, áreas táctiles de 44 px en móvil y `prefers-reduced-motion` respetado.
