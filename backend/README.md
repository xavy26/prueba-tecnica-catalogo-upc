# Backend — API del Catálogo de Productos UPC

NestJS 11 + TypeORM + PostgreSQL. Puerto **3000**.

```bash
npm install
npm run load         # migraciones + carga de data/productos.csv + usuarios (idempotente)
npm run start:dev    # API en http://localhost:3000
npm test             # pruebas unitarias con Jest
npm run lint
```

Estructura de `src/`: `auth/` (login, guards de JWT y roles), `products/` (CRUD), `catalog/` (categorías y
subcategorías de solo lectura), `load/` (carga del CSV), `health/` (`GET /health`), `common/` (filtro global de
errores, validadores y fechas ISO UTC), `users/` y `database/migrations/`.

Instrucciones completas, endpoints y decisiones en el [README de la raíz](../README.md).
