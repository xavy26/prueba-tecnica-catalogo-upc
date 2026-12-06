---
name: Catálogo de Productos UPC
description: Etiqueta de góndola para un catálogo interno: UPC grande en cifras tabulares, banda de color del departamento, un solo azul de acción.
colors:
  background: "#f5f6f8"
  foreground: "#10141a"
  card: "#ffffff"
  muted: "#eceff3"
  muted-foreground: "#4f5967"
  accent: "#e8ecf2"
  border: "#dfe3e9"
  border-strong: "#c3c9d3"
  input-stroke: "#8a94a3"
  primary: "#1d4ed8"
  primary-hover: "#1e40af"
  primary-tint: "#e8effd"
  primary-ink: "#1e3a8a"
  destructive: "#b42318"
  destructive-hover: "#912018"
  destructive-tint: "#fdecea"
  success: "#166534"
  success-tint: "#e8f5ec"
  dept-beb: "#0e7490"
  dept-beb-tint: "#e6f4f8"
  dept-beb-ink: "#0b5568"
  dept-lac: "#6d28d9"
  dept-lac-tint: "#f1ecfd"
  dept-lac-ink: "#4c1d95"
  dept-lim: "#15803d"
  dept-lim-tint: "#e8f5ec"
  dept-lim-ink: "#14532d"
  dept-pan: "#b45309"
  dept-pan-tint: "#fbf0dc"
  dept-pan-ink: "#7c3a06"
  dept-snk: "#c2410c"
  dept-snk-tint: "#fcece3"
  dept-snk-ink: "#8a2f09"
  dept-other: "#475569"
  dept-other-tint: "#eceff3"
  dept-other-ink: "#1e293b"
typography:
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: "2.25rem"
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 88"
  upc-hero:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.025em"
    fontFeature: "'tnum' 1"
    fontVariation: "'wdth' 88"
  upc-row:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: "1.5rem"
    letterSpacing: "0.025em"
    fontFeature: "'tnum' 1"
    fontVariation: "'wdth' 88"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.375
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: "1rem"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  xxl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 14px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-outline:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    height: "36px"
  button-destructive:
    backgroundColor: "{colors.destructive}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    height: "36px"
  button-destructive-outline:
    backgroundColor: "{colors.card}"
    textColor: "{colors.destructive}"
    rounded: "{rounded.md}"
    height: "32px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 12px"
  category-tag:
    backgroundColor: "{colors.dept-beb-tint}"
    textColor: "{colors.dept-beb-ink}"
    rounded: "{rounded.sm}"
    padding: "2px 6px"
  role-badge:
    backgroundColor: "{colors.primary-tint}"
    textColor: "{colors.primary-ink}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  table-surface:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.lg}"
---

# Design System: Catálogo de Productos UPC

## Overview

**Creative North Star: "La Etiqueta de Góndola"**

La interfaz es la etiqueta de precio de un estante: un código UPC grande en cifras tabulares, una descripción corta y una banda de color que dice el departamento sin leer. Fondo blanco frío, tinta casi negra, un único azul de acción. La tabla y el formulario son el producto; todo lo demás es marco. Es una herramienta de mantenimiento, no un panel de métricas.

El color tiene dos empleos y ninguno decorativo: identificar el departamento (BEB, LAC, LIM, PAN, SNK) y señalar estado (error, éxito). Las superficies son planas, separadas por reglas finas; las esquinas son pequeñas; las tarjetas no llevan sombra. La tipografía es una grotesca compacta (Archivo a 88 % de ancho en títulos y cifras de UPC), como la rotulación de un estante.

Rechaza la tabla gris genérica de admin y la barra lateral con tarjetas de métricas.

**Key Characteristics:**
- Banda de departamento: primera columna en escritorio, franja superior de cada fila en móvil, cabecera del detalle, tira de cinco colores en el login.
- UPC siempre en cifras tabulares y ancho condensado; en el detalle, además, dibujado como código de barras UPC-A real (solo visual).
- Un solo botón primario azul por pantalla; rojo solo para error y eliminar.
- Planos, con regla fina de 1 px; sombra únicamente en capas flotantes (aviso, diálogo).
- Tema claro; todo el color sale de variables CSS para añadir un tema oscuro redefiniéndolas.

## Colors

Paleta fría y casi neutra, con un azul de acción y cinco colores de departamento que aparecen solo donde hay una categoría.

### Primary
- **Azul de Acción** (#1d4ed8): botón primario, enlaces, foco (anillo), cursor y selección. Hover #1e40af. Tinte #e8effd con tinta #1e3a8a para el rol admin y la selección de texto.

### Secondary: Departamentos
Cada departamento tiene sólido (banda, texto blanco encima), tinte (fondo de chip) y tinta (texto sobre el tinte). Se activan con `data-dept="BEB"` y las variables `--dept`, `--dept-tint`, `--dept-ink`.
- **Bebidas, Teal Profundo** (#0e7490): BEB.
- **Lácteos, Violeta** (#6d28d9): LAC.
- **Limpieza, Verde Hoja** (#15803d): LIM.
- **Panadería, Ámbar Tostado** (#b45309): PAN.
- **Snacks, Naranja Quemado** (#c2410c): SNK.
- **Otro, Pizarra** (#475569): cualquier código desconocido.
Tintes y tintas por departamento están en el frontmatter.

### Tertiary: Estado
- **Rojo Alerta** (#b42318): errores y eliminar. Hover #912018, tinte #fdecea.
- **Verde Éxito** (#166534): avisos de éxito, tinte #e8f5ec.

### Neutral
- **Fondo Frío** (#f5f6f8): fondo de página.
- **Tinta** (#10141a): texto principal y logotipo-icono.
- **Blanco Tarjeta** (#ffffff): tarjetas, cabecera, inputs, popovers.
- **Gris Apagado** (#eceff3) / **Acento** (#e8ecf2): cabecera de tabla (60 %), hover, campos de solo lectura.
- **Texto Secundario** (#4f5967): descripciones, fechas, etiquetas de tabla.
- **Regla** (#dfe3e9) y **Regla Fuerte** (#c3c9d3): bordes de fila y de contenedor.
- **Trazo de Campo** (#8a94a3): borde de inputs y selects.

### Named Rules
**The One Action Blue Rule.** El azul (#1d4ed8) es el único color de acción. Nada más se vuelve azul-botón.
**The Category Only Rule.** Los colores de departamento solo identifican una categoría de producto. Nunca decoran, nunca van sin el código escrito.
**The Red Is Destructive Rule.** El rojo es solo error y eliminar.

## Typography

**Display / Body Font:** Archivo (variable con eje de ancho `wdth`, vía `next/font/google`), con ui-sans-serif, system-ui como respaldo.

**Character:** Grotesca compacta y neutra. El ancho 88 % (clase `.condensed`) se reserva a títulos de pantalla y a cada UPC; el resto va a ancho normal.

### Hierarchy
- **Headline** (600, 1.5rem móvil / 1.75rem escritorio, 2.25rem, -0.025em, ancho 88 %): único h1 por pantalla.
- **UPC hero** (600, 2.25rem móvil / 3rem desde sm, interlineado 1, +0.025em, tabular, ancho 88 %): UPC en el detalle.
- **UPC row** (600, 1.0625rem, 1.5rem, +0.025em, tabular, ancho 88 %): UPC en filas del listado.
- **Title** (600, 1.25rem móvil / 1.5rem escritorio, -0.025em): descripción del producto en el detalle.
- **Body** (400, 0.9375rem, 1.5): texto general; tablas y detalle a 0.875rem.
- **Label** (500, 0.75rem, 1rem): encabezados de columna, badges. Códigos de departamento en 600 con tracking `wide`.

### Named Rules
**The Tabular UPC Rule.** Todo UPC, fecha y contador usa cifras tabulares (`.tnum`). El UPC además va en `.condensed`.
**The 16px Input Rule.** Los campos miden 16 px en móvil (para que iOS no amplíe) y 14 px desde `md`.

## Layout

Contenedor `max-w-7xl` centrado con relleno 16 / 24 / 32 px (base / sm / lg); detalle y formulario a `max-w-3xl`. Cabecera fija de 56 px. Ritmo vertical de 20 px (`space-y-5`) entre bloques. Densidad de oficina: filas de tabla con relleno vertical de 10 px y encabezado de 40 px.

Escritorio (`md`+): tabla real con columnas Categoría (banda, 96 px), UpcCode, UpcDescription, SubCategoría, fechas (solo `lg`) y Acciones. Móvil: cada fila es una rejilla apilada: franja de departamento con subcategoría a la derecha, UPC grande, descripción, y acciones como iconos de 44 px. Áreas táctiles de 44 px bajo `md`; 32-36 px desde `md`. Las acciones llevan el producto como texto solo para lectores de pantalla.

## Elevation & Depth

Plano por defecto. La profundidad se marca con fondo blanco sobre fondo frío y reglas de 1 px; las filas resaltan con tinte (`muted/60`) al hover y al foco. Solo las capas flotantes llevan sombra suave y difusa.

### Shadow Vocabulary
- **Aviso** (`box-shadow: 0 12px 32px -12px rgb(16 20 26 / 0.3)`): toast inferior.
- **Diálogo** (`box-shadow: 0 18px 48px -12px rgb(16 20 26 / 0.35)`): confirmación modal.

### Named Rules
**The Flat Card Rule.** Tarjetas, tablas y formularios no tienen sombra. Solo lo que flota sobre la página la lleva.

## Shapes

Esquinas pequeñas: tags 4 px, botones y campos 6 px (`--radius` 0.375rem), contenedores 8 px, aviso y diálogo 8 y 12 px, badge de rol en cápsula. Bordes de 1 px en todo contenedor. Las bandas de departamento son rectángulos a sangre dentro del contenedor redondeado (`overflow-hidden`). El logotipo-icono es un cuadrado de tinta de 28 px (6 px) con un icono de código de barras.

## Components

### Buttons
- **Shape:** 6 px, texto 14 px medio, 44 px de alto en móvil y 36 px (sm 32 px) desde `md`; pulsar escala a 0.97.
- **Primary:** azul de acción, texto blanco; uno por pantalla ("Nuevo producto", enviar).
- **Outline / Secondary / Ghost:** borde fuerte sobre blanco; hover `accent`. Las acciones de fila en escritorio son texto azul sin borde.
- **Destructive:** sólido rojo solo en el diálogo de confirmación. **Destructive-outline** (borde rojo 40 %, texto rojo) en la fila y el detalle; separado de Ver/Editar por un margen (ml-5 en escritorio).
- **Focus:** contorno de 2 px del color de anillo con desfase de 2 px (rojo en destructivos).

### Category tag (CategoryTag)
Chip de 4 px con cuadradito de color y el código escrito. Reposo: tinte con tinta; activo (`tone="solid"`, o fila bajo hover/foco): sólido con texto blanco. Mismo componente en listado, detalle y formulario.

### Inputs / Fields
Fondo blanco, borde `#8a94a3` de 1 px, radio 6 px. Foco: borde azul y anillo de 3 px al 25 %. Solo lectura: fondo gris apagado y borde regla. Inválido: borde rojo y anillo rojo; el error va junto al campo con icono y texto. Select nativo con chevron.

### Navigation
Cabecera blanca fija, 56 px, regla inferior: logotipo-icono más "Catálogo UPC" a la izquierda; usuario (desde sm), badge de rol y "Cerrar sesión" (solo icono en móvil) a la derecha. Enlace "Saltar al contenido". El rol manager no ve las acciones que no puede usar; no se deshabilitan.

### Role badge
Cápsula 12 px con icono y texto: admin en tinte azul, manager en blanco con borde fuerte.

### Alerts and toast
Alerta en línea: borde, tinte y texto del color de estado, con icono y texto siempre (`role="alert"` para error). Toast de 6 s abajo, entrada con transform y opacidad en 200 ms.

### Product row (signature)
Fila de lista = etiqueta de góndola: banda de departamento, UPC condensado, descripción, subcategoría. Detalle: cabecera de banda con categoría y subcategoría, UPC a 3rem y código de barras UPC-A en SVG (`currentColor`, 256 px) a la derecha, y debajo lista de definiciones con reglas.

### Login
Tarjeta de 448 px con tira de cinco departamentos (columnas iguales, blanco sobre sólido) encima del formulario; usuarios de prueba en bloque punteado.

## Do's and Don'ts

### Do:
- **Do** usar `data-dept` y las variables `--dept*` para cualquier color de categoría; añade departamentos en globals.css.
- **Do** escribir siempre el código del departamento junto a su color.
- **Do** poner el UPC en `.tnum .condensed` en todas partes.
- **Do** mantener una sola acción primaria azul por pantalla y aislar Eliminar de Ver/Editar.
- **Do** dar a cada icono-solo un nombre accesible y 44 px táctiles en móvil.
- **Do** separar contenedores con borde de 1 px (#dfe3e9), no con sombra.

### Don't:
- **Don't** usar color de departamento, azul ni rojo como decoración.
- **Don't** añadir sombras a tarjetas, tablas o formularios.
- **Don't** deshabilitar acciones de rol; si el manager no puede, no aparecen.
- **Don't** transmitir significado solo con color: icono y texto siempre.
- **Don't** usar tarjetas de métricas, barra lateral ni tabla gris genérica.
