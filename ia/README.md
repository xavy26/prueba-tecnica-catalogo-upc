# Uso de IA en esta prueba

## Herramientas

| Herramienta | Uso |
|---|---|
| Claude Code (CLI/extensión VS Code) | Análisis del PDF y del CSV, plan de implementación, y generación asistida de código |

## Documentos

- [`planes/01-plan-implementacion.md`](planes/01-plan-implementacion.md): plan completo (hallazgos, modelo, endpoints, fases y commits).
- [`prompts/01-prompt-inicial.md`](prompts/01-prompt-inicial.md): prompt que inició el trabajo.

## Qué se aceptó, modificó y descartó

_Completar durante la implementación. Una fila por decisión relevante._

| Decisión | Propuesta de la IA | Resultado | Por qué |
|---|---|---|---|
| Carga del CSV sucio | Staging con las 120 filas crudas + `products` íntegro; rechazar filas inválidas | _pendiente_ | Reconcilia “no perder registros” con UPC único |
| `X-Jwt-Secret` | Aceptar solo si es igual a `JWT_SECRET` del servidor | **Aceptado e implementado** (`AuthService.resolveSecret`, comparación en tiempo constante; probado con pruebas unitarias y `curl`) | Si la API firmara con cualquier secreto recibido, cualquiera forjaría tokens de admin. El secreto sigue visible en el bundle del Front (`NEXT_PUBLIC_`): riesgo documentado, no resuelto |
| Versiones de dependencias | `npm i` instaló `@nestjs/config` 12 (solo ESM) y `typeorm` 1.x con Nest 11 | **Corregido**: `@nestjs/config@4`, `@nestjs/typeorm@11`, `typeorm@0.3` | Jest no podía cargar el paquete ESM (las pruebas fallaban); detectado al ejecutar las pruebas de la fase 2, no por la IA al instalar |
| CLI de Nest | `nest new` (CLI 12 por defecto) genera Nest 12, ESM y Vitest | **Modificado**: se usó `@nestjs/cli@11` (Nest 11, CommonJS, Jest) | HU-E1 pide Jest explícitamente; ESM + decoradores de TypeORM añade riesgo sin beneficio |
| Pertenencia subcategoría ⊂ categoría en la carga | El plan decía solo “la subcategoría debe pertenecer a la categoría” y no definía cómo saberlo | **Decidido al implementar**: convención de prefijo (`LAC-LEC` ∈ `LAC`) más verificación contra la BD; se descartó inferirlo por mayoría de pares del CSV | Determinista, no depende del orden de las filas; el CSV nunca trae nombres, solo códigos |
| Resultado de la carga | Estimación del plan: ~109 cargadas, ~10 rechazadas | **Aceptado**: 109 cargadas, 1 repetida, 10 rechazadas, 2 con aviso (verificado ejecutando `npm run load` dos veces) | Segunda ejecución: 0 productos nuevos, mismos totales |
| Verificación de la API de productos | La IA escribió pruebas unitarias que pasaron a la primera | **Ampliado con `curl` contra la BD real**, que destapó dos defectos que las pruebas no veían | (1) `ON CONFLICT DO NOTHING` gastaba un id de la secuencia por producto en cada recarga (ids 1…109 → 437): ahora se consulta antes de insertar. (2) Un campo faltante devolvía tres mensajes mezclados: se activó `stopAtFirstError` y se ordenaron los validadores para decir solo «es obligatorio» |
| Eliminación | `GET /products/:id/delete` según el PDF | **Aceptado con matiz**: el token va en `Authorization: Bearer` (un GET no tiene body) y se añadió `DELETE /products/:id` | Un GET que borra es inseguro (CSRF, prefetch); se deja documentado |
| Editar | PUT y PATCH | **Los dos exigen los 3 campos obligatorios** | La regla del PDF dice «al crear y al editar»; PATCH parcial la violaría |
| Auditoría del formulario | Guardar `dateAdded/addedBy/updatedDate/modifiedBy` tal cual | **Aceptado**; si faltan, la API usa la fecha actual y el usuario del token | HU-02 CA7 lo pide así; el valor enviado por el cliente no es de confianza, pero es requisito |
| Lint | `npm run lint` no se ejecutó en la fase 1-2 | **Corregido en la fase 3**: 12 errores de `no-unsafe-*` (código y specs) | Se tipó el payload del JWT y el resultado de `query`; en `*.spec.ts` se desactivaron las reglas `no-unsafe-*` porque los matchers de Jest devuelven `any` |
| … | … | … | … |

## Extractos relevantes de conversaciones

_Añadir aquí o en `prompts/` los intercambios que cambiaron una decisión._
