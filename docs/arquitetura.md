# Arquitetura

O PedidoAgil não é monorepo. Backend, frontend e mobile são aplicações separadas com seus próprios manifests.

- Backend: Fastify expõe a API inicial e mantém o schema Prisma preparado para PostgreSQL.
- Frontend: Vite em `5178`, com primeira tela focada no Quadro de pedidos.
- Mobile: Capacitor encapsula o build gerado em `../frontend/dist`.
- Docker Compose: projeto `pedido-agil` com Postgres, backend e frontend.
