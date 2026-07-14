# PedidoAgil

Sistema Docker-first para operação de lanchonete com backend Fastify, frontend React/Vite e mobile via Capacitor.

## Executar

```bash
docker compose up -d --build
```

Serviços:

- Backend: `http://localhost:3338/health`
- Frontend: `http://localhost:5178`
- PostgreSQL: `localhost:5435`

A porta oficial do Vite neste projeto é `5178`.

## Estrutura

- `backend/`: Node.js, Fastify, Prisma e PostgreSQL. O container escuta em `3333` e o host publica em `3338`.
- `frontend/`: React, Vite e Tailwind.
- `mobile/`: Capacitor apontando para `../frontend/dist`.
- `docs/`: decisões e guias do MVP.

## Mobile

```bash
docker run --rm -it -v "$PWD/frontend:/app" -w /app node:22-alpine sh -lc "npm install && npm run build"
docker run --rm -it -v "$PWD:/workspace" -w /workspace/mobile node:22-alpine sh -lc "npm install && npx cap sync android"
```
