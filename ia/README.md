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
| … | … | … | … |

## Extractos relevantes de conversaciones

_Añadir aquí o en `prompts/` los intercambios que cambiaron una decisión._
