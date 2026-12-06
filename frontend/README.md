# Frontend — Catálogo de Productos UPC

Next.js (App Router) + React + Tailwind. Puerto **3001**.

```bash
pnpm install
pnpm run dev     # http://localhost:3001
pnpm run build && pnpm start
```

Variables (`frontend/.env`, versionado a propósito): `NEXT_PUBLIC_API_URL` y `NEXT_PUBLIC_JWT_SECRET`
(debe coincidir con `JWT_SECRET` de la raíz). Instrucciones completas en el [README de la raíz](../README.md).
