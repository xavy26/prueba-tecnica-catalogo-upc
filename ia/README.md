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
| `X-Jwt-Secret` | Aceptar solo si es igual a `JWT_SECRET` del servidor | _pendiente_ | Evita forjar tokens con un secreto arbitrario |
| CLI de Nest | `nest new` (CLI 12 por defecto) genera Nest 12, ESM y Vitest | **Modificado**: se usó `@nestjs/cli@11` (Nest 11, CommonJS, Jest) | HU-E1 pide Jest explícitamente; ESM + decoradores de TypeORM añade riesgo sin beneficio |
| Pertenencia subcategoría ⊂ categoría en la carga | El plan decía solo “la subcategoría debe pertenecer a la categoría” y no definía cómo saberlo | **Decidido al implementar**: convención de prefijo (`LAC-LEC` ∈ `LAC`) más verificación contra la BD; se descartó inferirlo por mayoría de pares del CSV | Determinista, no depende del orden de las filas; el CSV nunca trae nombres, solo códigos |
| Resultado de la carga | Estimación del plan: ~109 cargadas, ~10 rechazadas | **Aceptado**: 109 cargadas, 1 repetida, 10 rechazadas, 2 con aviso (verificado ejecutando `npm run load` dos veces) | Segunda ejecución: 0 productos nuevos, mismos totales |
| … | … | … | … |

## Extractos relevantes de conversaciones

_Añadir aquí o en `prompts/` los intercambios que cambiaron una decisión._
