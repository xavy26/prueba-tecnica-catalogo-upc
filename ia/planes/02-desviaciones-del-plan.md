# Desviaciones entre el plan y lo entregado

Referencia: [`01-plan-implementacion.md`](01-plan-implementacion.md).

| Tema | Plan | Entregado | Motivo |
|---|---|---|---|
| Subcategorías cargadas | ~15 (estimación) | 17 | La estimación era aproximada; el valor real sale de las filas válidas |
| Resumen de la carga | `{ totalRows, categories, subCategories, products, duplicates, rejected, warnings, users }` | `{ totalRows, loaded, newlyInserted, duplicates, rejected, warnings, totals{…}, rejections[], warningDetails[] }` | Se añadió `newlyInserted` para demostrar la idempotencia y el motivo de cada fila rechazada |
| Estado de filas en `import_rows` | `loaded \| duplicate \| rejected \| warning` | Igual | — |
| Versión de Nest | «NestJS» sin versión | Nest 11 con Jest | La CLI actual genera Nest 12 + Vitest; HU-E1 pide Jest |
| Eliminar | `GET /products/:id/delete` y `DELETE` | Igual; el token va en `Authorization` | Un GET no tiene body |
| Búsqueda y paginación en el listado | No estaban | Añadidas (búsqueda por nombre/UPC/categoría, 15 por página) | El catálogo tiene 109 filas; sin ellas la tabla es poco usable |
| Aviso tras guardar/eliminar | «confirmación y listado actualizado» | Aviso verde temporal + listado recargado | HU-02 CA7 |
| `/health` | `@nestjs/terminus` con healthcheck en compose | Igual, pero el servicio `api` de compose es **opcional** (`--profile api`) | No obligar al evaluador a construir una imagen para levantar el proyecto |
| Gestor de paquetes | npm | pnpm (`pnpm-lock.yaml` en `backend/` y `frontend/`) | Decisión de la persona tras la primera entrega; los comandos de este plan que dicen `npm` se leen como `pnpm run` |
| Documentación de la API | No estaba | Swagger/OpenAPI en `/docs` (`@nestjs/swagger`), con un test de cobertura de rutas | Petición posterior a la entrega inicial |
| Pruebas | Jest para campos obligatorios, UPC único, login y roles | 83 pruebas: las anteriores + JWT (`alg=none`), filtro de errores, validación de filas del CSV y permisos por HTTP real con supertest | Cobertura de HU-E1 con margen |
| Presupuesto de tiempo | Fase 4 ≈ 2,5 h | Fase 4 más larga de lo previsto | Las pruebas de navegador y la instalación desde cero destaparon problemas de sesión y de `next build` |

**No se hizo** (y estaba fuera de lo comprometido): hash o cifrado de contraseñas, expiración de tokens, login por `POST`,
pruebas automáticas del Front dentro del repositorio.
