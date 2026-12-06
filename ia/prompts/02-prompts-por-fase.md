# Prompts por fase

Instrucciones literales de la persona, en orden. Antes de cada una la IA presentó el resultado de la fase anterior y
preguntó si continuaba; no se avanzó sin esa respuesta.

| # | Instrucción | Resultado |
|---|---|---|
| 1 | «Sí, arranca con la Fase 0 y la Fase 1. En cada fase crea el árbol de contexto con graphify» *(respuesta al plan, que terminaba con dos decisiones por confirmar: rechazar las filas 103, 115 y 116 en lugar de repararlas, y usar TypeORM)* | Fase 0 (git, commits, Postgres) y Fase 1 (modelo, migración, carga idempotente con resumen, usuarios semilla) |
| 2 | «Sí, sigue con la Fase 2 y actualiza el grafo» | Login JWT HS256, guards de JWT y roles, filtro global de errores, CORS |
| 3 | «Sí, sigue con la Fase 3 y actualiza el grafo» | Catálogo de solo lectura y CRUD de productos con 400/401/403/404/409 |
| 4 | «Sí, sigue con la Fase 4 y actualiza el grafo» | Frontend Next.js completo |
| 5 | «Sí, sigue con la Fase 5 y actualiza el grafo» | `/health`, servicio `api` en Docker, README final, carpeta `ia/` |

**Nota sobre la decisión 1.** La respuesta fue un «Sí» global a avanzar: no discutió una por una las decisiones
propuestas, que quedaron aceptadas por defecto. Por eso están todas justificadas en `README.md` y en
[`planes/02-desviaciones-del-plan.md`](../planes/02-desviaciones-del-plan.md), para que la defensa técnica pueda revisarlas.

## Prompts de los subagentes de graphify

Al cierre de cada fase, la skill de graphify lanzó un subagente de Claude (`general-purpose`) para extraer conceptos y
decisiones de los documentos nuevos o modificados (`README.md`, `ia/README.md`, etc.). El código se analiza con AST, sin IA.
El prompt sigue la plantilla de la skill (`references/extraction-spec.md`: esquema JSON de nodos y aristas, reglas de
confianza `EXTRACTED`/`INFERRED`/`AMBIGUOUS`, formato de ids) y se adapta a cada lote de archivos. Ejemplo (fase 3):

```
You are a graphify extraction subagent. Read the file below and extract a small knowledge graph fragment
(8-22 nodes). Write ONLY valid JSON with the Write tool to graphify-out/chunk_fase3.json.
File: ia/README.md
Rules: extract named concepts/decisions (one node per decision/tool; the WHY goes in a `rationale` attribute) ...
```

Su salida es un archivo temporal que no se versiona (`graphify-out/` está en `.gitignore`).
