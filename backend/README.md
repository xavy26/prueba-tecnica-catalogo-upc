# Backend — API del Catálogo de Productos UPC

NestJS 11 + TypeORM + PostgreSQL. Puerto **3000**.

```bash
pnpm install
pnpm run load        # migraciones + carga de data/productos.csv + usuarios (idempotente)
pnpm run start:dev   # API en http://localhost:3000
pnpm test              # pruebas unitarias con Jest
pnpm run lint
```

Estructura de `src/`: `auth/` (login, guards de JWT y roles), `products/` (CRUD), `catalog/` (categorías y
subcategorías de solo lectura), `load/` (carga del CSV), `health/` (`GET /health`), `common/` (filtro global de
errores, validadores y fechas ISO UTC), `users/` y `database/migrations/`.

Instrucciones completas, endpoints y decisiones en el [README de la raíz](../README.md).
