# Frontend — Catálogo de Productos UPC

Next.js (App Router) + React + Tailwind. Puerto **3001**.

```bash
pnpm install
pnpm run dev     # http://localhost:3001
pnpm run build && pnpm start
```

Variables (`frontend/.env`, versionado a propósito): `NEXT_PUBLIC_API_URL` y `NEXT_PUBLIC_JWT_SECRET`
(debe coincidir con `JWT_SECRET` de la raíz). Instrucciones completas en el [README de la raíz](../README.md).

## Interfaz y sistema de diseño

Next.js 16 + Tailwind 4 + componentes de **shadcn/ui** (base Radix, copiados en `src/components/ui/`, no una dependencia
opaca). Solo tema claro; todo el color sale de variables CSS en [`src/app/globals.css`](src/app/globals.css), de modo que un
tema oscuro futuro es redefinir esas variables.

| Pieza | Dónde |
|---|---|
| Tokens (superficies, tinta, acción azul, error, departamentos, radios, movimiento) | `src/app/globals.css` |
| Primitivas (Button, Input, NativeSelect, Alert, Badge, Table, Skeleton, AlertDialog) | `src/components/ui/` |
| Etiqueta de departamento (`BEB`, `LAC`, `LIM`, `PAN`, `SNK`; otro código = gris) | `src/components/category-tag.tsx` |
| Código de barras UPC-A del detalle (solo visual, se dibuja con los 12 dígitos) | `src/components/upc-barcode.tsx` |
| Campo con etiqueta, ayuda y error · cabecera de pantalla · rol | `field.tsx`, `page-header.tsx`, `role-badge.tsx` |

Reglas: un único azul de acción; el color de departamento solo identifica la categoría; el rojo solo es error o eliminar;
el significado nunca va solo en el color (código escrito, icono y texto). Áreas táctiles de 44 px en móvil, tipografía de
16 px en campos (iOS no amplía), cifras tabulares para UPC y fechas, y `prefers-reduced-motion` anula transiciones y
animaciones. Las animaciones solo usan `transform` y `opacity`, duran entre 150 y 250 ms y nunca se aplican a acciones de teclado.

Solo cambió la capa visual: `lib/`, `providers.tsx` (salvo el tipo opcional del aviso), la validación del formulario y las
llamadas a la API son las mismas. Consecuencias visibles: la confirmación de eliminar es un `alertdialog` (no se cierra con
clic fuera, sí con Escape o «Cancelar»); los avisos salen como notificación inferior de 6 s; en el listado las fechas se
ocultan por debajo de 1024 px (siguen en el detalle).
