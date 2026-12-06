# Uso de IA en esta prueba

Se usó IA de forma intensiva y agéntica. Este documento dice qué herramientas, cómo se trabajó, y sobre todo
**qué se aceptó, qué se modificó, qué se descartó y qué errores de la IA se detectaron y corrigieron**.

## Herramientas

| Herramienta | Para qué |
|---|---|
| **Claude Code** (extensión de VS Code, modelo Claude Sonnet 5.5) | Todo el trabajo: análisis del PDF y del CSV, plan, backend NestJS, frontend Next.js, pruebas, README |
| **graphify** (skill de Claude Code) | Árbol de contexto del repositorio (`graph.json`, `GRAPH_REPORT.md`), actualizado al final de cada fase. Usa subagentes de Claude para extraer conceptos de los documentos |
| **Playwright** (script local, no versionado) | Verificar la UI en un navegador real: 36 comprobaciones de extremo a extremo contra la API y la BD reales |

No se usó Copilot, Cursor ni ChatGPT.

## Cómo se trabajó

1. **Plan primero.** Antes de escribir código, la IA leyó el PDF y analizó `productos.csv`; el plan resultante está en [`planes/01-plan-implementacion.md`](planes/01-plan-implementacion.md). Detectó que las historias (redactadas por un PO no técnico) contienen contradicciones y requisitos inseguros.
2. **Una fase a la vez**, cada una aprobada por la persona antes de empezar la siguiente (ver [`prompts/`](prompts/)), con commits incrementales y el grafo actualizado al cerrarla.
3. **Verificar contra la realidad, no contra la IA:** `tsc`, `eslint`, `jest`, `curl` contra PostgreSQL, `next build` y una prueba de navegador. Varios defectos aparecieron solo así (ver «Errores de la IA»).
4. **Prueba de instalación desde cero** al final: clon limpio del repositorio, `docker compose up`, `pnpm install`, `pnpm run load`, API, Front y la prueba de navegador.

## Documentos

- [`planes/01-plan-implementacion.md`](planes/01-plan-implementacion.md): plan inicial (hallazgos, modelo, endpoints, fases).
- [`planes/02-desviaciones-del-plan.md`](planes/02-desviaciones-del-plan.md): qué cambió entre el plan y lo entregado, y por qué.
- [`prompts/01-prompt-inicial.md`](prompts/01-prompt-inicial.md): el prompt que inició el trabajo.
- [`prompts/02-prompts-por-fase.md`](prompts/02-prompts-por-fase.md): las instrucciones de cada fase y los prompts de los subagentes.
- [`prompts/03-extractos-de-conversacion.md`](prompts/03-extractos-de-conversacion.md): extractos que cambiaron una decisión.
- [`contexto/GRAPH_REPORT.md`](contexto/GRAPH_REPORT.md): reporte del árbol de contexto generado por graphify al cierre.

## Aceptado

| Qué | Por qué |
|---|---|
| **Staging de las 120 filas del CSV** (`import_rows`) y solo las válidas en `products` | Reconcilia «no perder ningún registro» con «UPC único» sin romper una regla de negocio. Resultado verificado: 109 cargadas, 1 repetida, 10 rechazadas, 2 con aviso; la segunda ejecución inserta 0 |
| **`X-Jwt-Secret` solo se acepta si es igual a `JWT_SECRET`** del servidor | Si la API firmara con cualquier secreto recibido, cualquiera forjaría tokens de admin. El secreto sigue visible en el bundle (`NEXT_PUBLIC_`): riesgo documentado, no resuelto |
| **Implementar los patrones inseguros que exige el PDF** (login por GET, token sin expiración, contraseñas en claro, `GET` que elimina, errores con `stack`) y documentarlos como riesgos | Son requisitos evaluables; se eligió cumplirlos y dejar explícito el riesgo en el README, con la mitigación mínima cuando no los rompe (`DELETE`, `EXPOSE_ERROR_DETAILS`) |
| **Duplicado de UPC en tres capas**: Front (lista completa), API (409) y `UNIQUE` en BD | El PDF pide el aviso en el Front, pero una regla de negocio no puede depender solo del cliente |
| **Roles en la API** (`RolesGuard`), con el Front solo ocultando botones | HU-04: «los permisos por rol se aplican en la API, no solo en el Front» |
| Documentación de Next 16 incluida en `node_modules` (el `create-next-app` advierte que no es el Next «de siempre») | Se leyó antes de escribir código; el `AGENTS.md` generado se ignora porque `next dev` lo regenera |

## Modificado

| Propuesta inicial | Resultado | Por qué |
|---|---|---|
| `nest new` con la CLI actual (Nest 12, ESM, Vitest) | `@nestjs/cli@11`: Nest 11, CommonJS, **Jest** | HU-E1 pide Jest; ESM + decoradores de TypeORM añade riesgo sin beneficio |
| Auditoría del formulario con inputs editables | Campos **de solo lectura**, pero se muestran y se envían | HU-02 CA7: «tal como el usuario los ve»; editables permitirían falsear quién creó el registro desde la UI |
| PATCH parcial | **PUT y PATCH exigen los 3 campos obligatorios** | El PDF dice «al crear y al editar» |
| Eliminar solo con `GET /products/:id/delete` | El GET se mantiene (con token en `Authorization`, un GET no tiene body) y se añade `DELETE /products/:id` | Un GET que borra es inseguro; la alternativa correcta queda disponible |
| Leer `localStorage` en un `useEffect` | `useSyncExternalStore` (`lib/session.ts`) | Evita `setState` síncrono en efectos (regla de React 19), no parpadea al hidratar y sincroniza pestañas |
| El plan no definía cómo saber a qué categoría pertenece una subcategoría | Convención de prefijo del CSV (`LAC-LEC` ∈ `LAC`) más verificación contra la BD | Determinista y no depende del orden de las filas. Se descartó inferirlo por mayoría de pares |
| `npm` como gestor de paquetes | **`pnpm`** (lockfile `pnpm-lock.yaml`, campo `packageManager`, `allowBuilds` en `backend/pnpm-workspace.yaml`; el `Dockerfile` usa `corepack`) | Petición de la persona al cierre. Se verificó con `tsc`, `eslint`, 83 pruebas, `nest build` y `next build` sobre el lockfile de pnpm |
| `docker compose up` levantaría la API en contenedor | Servicio `api` **opcional** (`--profile api`) con healthcheck sobre `/health` | HU-E2 pide usar `/health` como healthcheck, pero construir una imagen por defecto haría fallar o demorar la instalación del evaluador |

## Descartado

| Qué | Por qué |
|---|---|
| Quitar el `UNIQUE` del UPC (o permitir nulos) para «cargar todo» | Rompe una regla de negocio explícita |
| Reparar filas dudosas del CSV (`4.24E+11`, `10433218194`, fecha `15/03/2026`) | Es adivinar; se rechazan y quedan auditadas con su motivo |
| Inferir la categoría de una subcategoría por mayoría de pares | Depende de los datos sucios |
| Versionar el script de Playwright | No es parte del producto; queda como evidencia de proceso descrita aquí |
| Cifrar o hashear las contraseñas | Soporte debe poder leerlas (requisito del PDF). Se documenta el riesgo en lugar de ocultarlo |

## Errores de la IA detectados y corregidos

Se listan porque son la mejor muestra de la revisión humana y de verificar contra la realidad.

| Qué falló | Cómo se detectó | Corrección |
|---|---|---|
| Registro falso en este mismo documento: una fila decía que «la IA propuso» inferir la pertenencia por mayoría de pares, y esa propuesta nunca existió | Revisión del propio texto al cerrar la fase 1 | Reescrita como decisión tomada al implementar |
| `npm i` instaló `@nestjs/config` 12 (solo ESM) y `typeorm` 1.x con Nest 11 | Las pruebas de la fase 2 no podían cargar el paquete | `@nestjs/config@4`, `@nestjs/typeorm@11`, `typeorm@0.3` |
| `npm run lint` no se ejecutó en las fases 1 y 2: 12 errores `no-unsafe-*` | Se ejecutó al cerrar la fase 3 | Payload del JWT tipado; reglas relajadas solo en `*.spec.ts` (los matchers de Jest devuelven `any`) |
| `ON CONFLICT DO NOTHING` consumía un id de la secuencia por producto en cada recarga (ids hasta 437 con 109 filas) | `curl` contra la BD real, no las pruebas unitarias | Se consulta antes de insertar |
| Un campo faltante devolvía tres mensajes mezclados | `curl` | `stopAtFirstError` y orden de los validadores |
| `read-only:` de Tailwind pintaba de gris los `<select>`; el aviso de éxito sobrevivía al cerrar sesión; placeholder del buscador cortado | Capturas de pantalla de la prueba de navegador | Corregidos |
| Los 2 primeros fallos de la prueba de navegador eran **del script**, no de la app (contaba la fila «Cargando…») | Revisión de por qué fallaba cada comprobación | Script corregido; no se «arregló» la app para que pasara |
| Al cerrar la fase 4, el guard de graphify rechazó escribir `graph.json` y el script ya había guardado reporte y manifiesto: estado a medias | Verificar el disco (380 nodos, no 470) en lugar de fiarse del mensaje final | Se reconstruyó el grafo y se comprobó 470 = 470 |
| Al arrancar el Front desde un clon limpio, Next 16 imprimió «Could not validate that a segment has instant navigation». Al corregirlo (renderizar siempre `children`) aparecieron **tres problemas nuevos**: `next build` fallaba (`useParams` sin `Suspense`), Next conserva ocultas las pantallas ya visitadas y arrastraba búsqueda y datos de la sesión anterior, y el botón de login quedaba en «Ingresando…» | Instalación desde cero y repetir la prueba de navegador | `Suspense`, `key` por usuario, carga de datos ligada al token, `setBusy(false)` en `finally` |

## Lo que sigue sin resolver

Está en el README de la raíz (sección «Supuestos y decisiones»): credenciales por URL, token sin expiración, secreto en el
bundle, contraseñas en claro, `GET` que elimina y errores con `stack`. Son decisiones del enunciado, no descuidos.
