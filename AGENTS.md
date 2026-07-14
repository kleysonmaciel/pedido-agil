# AGENTS.md — PedidoÁgil

## 1. Identidade do Projeto

**Nome do projeto:** PedidoÁgil  
**Tipo:** Sistema de gerenciamento de lanchonete  
**Objetivo:** Criar uma aplicação web rápida, leve e intuitiva para gerenciar pedidos, produtos, categorias, caixa, delivery, balcão/mesa, relatórios e configurações.

O projeto deve ser desenvolvido com foco em:

- alta performance;
- baixo consumo de recursos do computador;
- usabilidade simples para operação em horário de pico;
- interface dark premium inspirada em Kanban de pedidos;
- arquitetura limpa;
- execução via Docker desde o início;
- possibilidade de encapsular o frontend web em aplicativo mobile usando Capacitor.

---

## 2. Caminho Oficial do Projeto

O caminho correto do projeto na máquina do usuário é:

```bash
/home/kleytin/Projetos/pessoal/pedido-agil
```

Sempre considerar este caminho como raiz oficial do projeto.

Exemplo:

```bash
cd /home/kleytin/Projetos/pessoal/pedido-agil
```

---

## 3. Regra Arquitetural Principal

Este projeto **não é monorepo**.

Não usar:

```text
pnpm-workspace.yaml
packages/shared
Turborepo
Nx
Lerna
workspace global
```

A estrutura correta deve ser separada em pastas independentes:

```text
pedido-agil/
├── backend/
├── frontend/
├── mobile/
├── docs/
├── docker-compose.yml
├── README.md
├── .gitignore
└── AGENTS.md
```

Cada aplicação deve ter seu próprio `package.json`.

---

## 4. Estrutura Esperada

```text
/home/kleytin/Projetos/pessoal/pedido-agil/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── database/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── customers/
│   │   │   ├── categories/
│   │   │   ├── products/
│   │   │   ├── orders/
│   │   │   ├── payments/
│   │   │   ├── reports/
│   │   │   └── settings/
│   │   ├── routes/
│   │   ├── shared/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── prisma/
│   │   └── schema.prisma
│   ├── tests/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── Login/
│   │   │   ├── Dashboard/
│   │   │   ├── Kanban/
│   │   │   ├── Orders/
│   │   │   ├── Products/
│   │   │   ├── Categories/
│   │   │   ├── Cashier/
│   │   │   ├── Reports/
│   │   │   └── Settings/
│   │   ├── services/
│   │   ├── store/
│   │   ├── styles/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   └── package.json
│
├── mobile/
│   ├── android/
│   ├── capacitor.config.ts
│   ├── package.json
│   └── README.md
│
├── docs/
│   ├── arquitetura.md
│   ├── mobile.md
│   ├── performance.md
│   ├── fluxos.md
│   └── paleta.md
│
├── docker-compose.yml
├── README.md
├── .gitignore
└── AGENTS.md
```

---

## 5. Stack Obrigatória

### Backend

Usar:

- Node.js 22;
- TypeScript;
- Fastify;
- Prisma;
- PostgreSQL;
- Zod;
- JWT;
- bcryptjs;
- Vitest.

Evitar:

- NestJS neste projeto inicial;
- arquitetura excessivamente complexa;
- microsserviços prematuros;
- dependências pesadas sem necessidade.

### Frontend

Usar:

- React;
- Vite;
- TypeScript;
- Tailwind CSS;
- Zustand;
- TanStack Query;
- React Router;
- React Hook Form;
- Zod;
- Lucide React.

Evitar:

- Redux para este MVP;
- bibliotecas visuais muito pesadas;
- animações infinitas;
- blur excessivo;
- componentes gigantes.

### Mobile

Usar:

- Capacitor;
- encapsulamento do build do frontend;
- `../frontend/dist` como diretório web.

Não criar um app mobile separado em Flutter ou React Native nesta primeira etapa.

---

## 6. Execução Docker-First

O projeto deve poder ser criado e executado sem instalar Node localmente.

O Docker deve ser usado para:

- criar backend;
- criar frontend;
- instalar dependências;
- rodar backend;
- rodar frontend;
- rodar PostgreSQL;
- executar Prisma;
- gerar build web para mobile.

---

## 7. Serviços Docker

O `docker-compose.yml` deve conter, no mínimo:

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: pedido_agil_postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: pedidoagil
      POSTGRES_USER: pedidoagil
      POSTGRES_PASSWORD: pedidoagil
    ports:
      - "5435:5432"
    volumes:
      - pedido_agil_postgres_data:/var/lib/postgresql/data
    networks:
      - pedido_agil_network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: pedido_agil_backend
    restart: unless-stopped
    env_file:
      - ./backend/.env
    ports:
      - "3333:3333"
    volumes:
      - ./backend:/app
      - pedido_agil_backend_node_modules:/app/node_modules
    depends_on:
      - postgres
    networks:
      - pedido_agil_network

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: pedido_agil_frontend
    restart: unless-stopped
    env_file:
      - ./frontend/.env
    ports:
      - "5178:5178"
    volumes:
      - ./frontend:/app
      - pedido_agil_frontend_node_modules:/app/node_modules
    depends_on:
      - backend
    networks:
      - pedido_agil_network

volumes:
  pedido_agil_postgres_data:
  pedido_agil_backend_node_modules:
  pedido_agil_frontend_node_modules:

networks:
  pedido_agil_network:
    driver: bridge
```

---

## 8. Paleta de Cores Oficial

A interface deve seguir uma pegada dark premium, moderna, objetiva e leve.

### Cores principais

| Uso | HEX |
|---|---|
| Fundo principal | `#060205` |
| Fundo secundário | `#0E090E` |
| Painel/card dark | `#1E1B1E` |
| Azul ação escuro | `#233246` |
| Azul ação claro | `#30516E` |
| Vermelho pedido novo | `#DC181A` |
| Vermelho claro | `#E44C4D` |
| Verde entrega | `#23B151` |
| Laranja preparo | `#EBA21C` |
| Amarelo pronto | `#EFC169` |
| Texto claro | `#E3E6E4` |

### Degradês oficiais

```css
/* Fundo geral */
background: linear-gradient(135deg, #060205, #0E090E, #1E1B1E);

/* Pedido novo */
background: linear-gradient(135deg, #DC181A, #E44C4D);

/* Preparando */
background: linear-gradient(135deg, #CA6A16, #EBA21C, #EFC169);

/* Entrega */
background: linear-gradient(135deg, #1E3D2A, #23B151);

/* Ação */
background: linear-gradient(135deg, #233246, #30516E);
```

---

## 9. Regras de Performance Visual

Manter a aparência bonita, mas evitar custo gráfico desnecessário.

Usar com moderação:

- sombras;
- transparência;
- glow;
- bordas iluminadas;
- transições.

Evitar:

- `backdrop-filter: blur()` em massa;
- animações infinitas;
- re-renderização de todo o Kanban;
- imagens muito grandes sem compressão;
- dashboard carregando dados pesados sem paginação;
- polling agressivo a cada 1 segundo.

Preferir:

- WebSocket ou SSE para atualização em tempo real;
- TanStack Query para cache;
- Zustand para estado local simples;
- componentes pequenos e memoizados;
- paginação no histórico;
- filtros por status e data no backend;
- índices no banco.

---

## 10. Módulos Obrigatórios do MVP

### 10.1 Login

Tela de autenticação com:

- e-mail;
- senha;
- botão entrar;
- validação de formulário;
- autenticação JWT.

### 10.2 Dashboard/KPIs

Exibir:

- pedidos ativos;
- faturamento do dia;
- ticket médio;
- clientes atendidos;
- gráfico de pedidos por hora;
- produtos mais vendidos.

### 10.3 Kanban de Pedidos

Tela principal da operação.

Colunas:

- Novo;
- Preparando;
- Pronto;
- Saiu para entrega;
- Balcão / Mesa;
- Finalizado;
- Cancelado.

Cada card deve exibir:

- número do pedido;
- cliente;
- tipo do pedido;
- itens;
- total;
- tempo do pedido;
- ação principal.

Ações:

- preparar pedido;
- marcar como pronto;
- saiu para entrega;
- entregar;
- finalizar;
- cancelar;
- imprimir.

### 10.4 Produtos

CRUD de produtos com:

- nome;
- categoria;
- descrição;
- preço;
- custo;
- código;
- status ativo/inativo;
- imagem opcional.

### 10.5 Categorias

CRUD de categorias com:

- nome;
- descrição;
- quantidade de produtos vinculados;
- status ativo/inativo.

### 10.6 Novo Pedido

Criar pedido com:

- cliente;
- telefone;
- tipo: delivery, balcão ou mesa;
- itens;
- observação;
- taxa de entrega;
- desconto;
- total;
- forma de pagamento opcional.

### 10.7 Caixa / Pagamento

Tela para:

- visualizar itens;
- escolher forma de pagamento;
- dinheiro;
- PIX;
- cartão de débito;
- cartão de crédito;
- valor recebido;
- troco;
- finalizar pagamento.

### 10.8 Histórico / Relatórios

Relatórios com:

- vendas por período;
- pedidos por status;
- formas de pagamento;
- produtos mais vendidos;
- ticket médio;
- cancelamentos.

### 10.9 Configurações

Configurações de:

- empresa;
- logo;
- endereço;
- telefone;
- moeda;
- fuso horário;
- impressora;
- taxa de entrega;
- usuários.

---

## 11. Modelo de Banco de Dados Inicial

Criar Prisma Schema com os modelos:

- User;
- Customer;
- Category;
- Product;
- Order;
- OrderItem;
- Payment;
- DeliveryAddress;
- AuditLog;
- CompanySettings.

### Regras do banco

- Usar UUID como ID principal.
- Usar `createdAt` e `updatedAt`.
- Criar enum para status do pedido.
- Criar enum para tipo do pedido.
- Criar enum para forma de pagamento.
- Indexar campos usados em filtros.

Status sugeridos:

```prisma
enum OrderStatus {
  NEW
  PREPARING
  READY
  OUT_FOR_DELIVERY
  COUNTER_OR_TABLE
  FINISHED
  CANCELED
}
```

Tipos de pedido:

```prisma
enum OrderType {
  DELIVERY
  COUNTER
  TABLE
}
```

Formas de pagamento:

```prisma
enum PaymentMethod {
  CASH
  PIX
  DEBIT_CARD
  CREDIT_CARD
}
```

---

## 12. API Backend Esperada

Rotas iniciais:

```text
GET    /health
POST   /auth/login
POST   /auth/register-admin

GET    /users
POST   /users
PUT    /users/:id
DELETE /users/:id

GET    /categories
POST   /categories
PUT    /categories/:id
DELETE /categories/:id

GET    /products
POST   /products
PUT    /products/:id
DELETE /products/:id

GET    /orders/active
GET    /orders
POST   /orders
GET    /orders/:id
PATCH  /orders/:id/status
POST   /orders/:id/cancel
POST   /orders/:id/finish

POST   /payments
GET    /reports/dashboard
GET    /reports/sales
GET    /settings/company
PUT    /settings/company
```

---

## 13. Regras de Usabilidade

A operação deve ser rápida e objetiva.

Priorizar:

- ações com 1 clique;
- botões grandes;
- texto legível;
- status por cor;
- layout Kanban claro;
- modo compacto para horário de pico;
- feedback visual imediato;
- atalhos de teclado em etapa futura.

Evitar:

- formulários longos desnecessários;
- muitas telas para finalizar pedido;
- botões pequenos;
- informações financeiras expostas na tela de cozinha;
- poluição visual.

---

## 14. Encapsulamento Mobile

O mobile deve usar Capacitor para empacotar o frontend.

Configuração esperada:

```ts
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'br.com.pedidoagil.app',
  appName: 'PedidoAgil',
  webDir: '../frontend/dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
```

Fluxo de build:

```bash
cd /home/kleytin/Projetos/pessoal/pedido-agil/frontend
npm run build

cd /home/kleytin/Projetos/pessoal/pedido-agil/mobile
npx cap sync android
npx cap open android
```

Quando executado via Docker:

```bash
cd /home/kleytin/Projetos/pessoal/pedido-agil

docker run --rm -it \
  -v "$PWD/frontend:/app" \
  -w /app \
  node:22-alpine \
  sh -lc "npm install && npm run build"

docker run --rm -it \
  -v "$PWD:/workspace" \
  -w /workspace/mobile \
  node:22-alpine \
  sh -lc "npx cap sync android"
```

---

## 15. Comandos Docker-First para Bootstrap

### Criar estrutura base

```bash
mkdir -p /home/kleytin/Projetos/pessoal/pedido-agil
cd /home/kleytin/Projetos/pessoal/pedido-agil

git init
mkdir -p backend frontend mobile docs
touch README.md .gitignore docker-compose.yml
```

### Criar backend via Docker

```bash
cd /home/kleytin/Projetos/pessoal/pedido-agil

docker run --rm -it \
  -v "$PWD:/workspace" \
  -w /workspace \
  node:22-alpine \
  sh -lc "
    cd backend &&
    npm init -y &&
    npm install fastify @fastify/cors @fastify/jwt @fastify/websocket prisma @prisma/client zod bcryptjs dotenv &&
    npm install -D typescript tsx tsup vitest @types/node @types/bcryptjs &&
    npx tsc --init &&
    npx prisma init &&
    mkdir -p src/config src/database src/modules src/routes src/shared tests &&
    touch src/server.ts src/app.ts .env.example Dockerfile .dockerignore
  "
```

### Criar frontend via Docker

```bash
cd /home/kleytin/Projetos/pessoal/pedido-agil

docker run --rm -it \
  -v "$PWD:/workspace" \
  -w /workspace \
  node:22-alpine \
  sh -lc "
    rm -rf frontend &&
    npm create vite@latest frontend -- --template react-ts &&
    cd frontend &&
    npm install &&
    npm install @tanstack/react-query zustand react-router-dom react-hook-form zod @hookform/resolvers lucide-react &&
    npm install -D tailwindcss@3 postcss autoprefixer vitest &&
    npx tailwindcss init -p &&
    touch .env.example Dockerfile .dockerignore
  "
```

### Criar mobile via Docker

```bash
cd /home/kleytin/Projetos/pessoal/pedido-agil

docker run --rm -it \
  -v "$PWD:/workspace" \
  -w /workspace \
  node:22-alpine \
  sh -lc "
    cd mobile &&
    npm init -y &&
    npm install @capacitor/core @capacitor/cli @capacitor/android &&
    npx cap init PedidoAgil br.com.pedidoagil.app --web-dir ../frontend/dist
  "
```

### Subir ambiente

```bash
cd /home/kleytin/Projetos/pessoal/pedido-agil

docker compose up -d --build
```

### Ver logs

```bash
docker compose logs -f
```

### Parar ambiente

```bash
docker compose down
```

---

## 16. Prompt Principal para o Codex no VSCode

Usar este prompt no Codex:

```text
Leia o AGENTS.md localizado em /home/kleytin/Projetos/pessoal/pedido-agil e implemente o projeto PedidoÁgil.

O projeto NÃO é monorepo.

Use obrigatoriamente esta estrutura:
- backend/
- frontend/
- mobile/
- docs/

Não crie pnpm-workspace, packages/shared, Turborepo, Nx ou Lerna.

A aplicação deve ser criada e executada via Docker desde o início.

Stack:
- Backend: Node.js + TypeScript + Fastify + Prisma + PostgreSQL.
- Frontend: React + Vite + TypeScript + Tailwind CSS.
- Mobile: Capacitor encapsulando o build do frontend.
- Banco: PostgreSQL via Docker.

Implementar MVP com:
1. Login JWT.
2. Dashboard/KPIs.
3. Kanban de pedidos.
4. CRUD de categorias.
5. CRUD de produtos.
6. Criação de pedido.
7. Alteração de status do pedido.
8. Caixa/pagamento.
9. Histórico/relatórios.
10. Configurações da empresa.
11. Docker Compose funcional.
12. README com comandos de execução.
13. Documentação em docs/.

Priorize baixo consumo de recursos, usabilidade, layout dark premium e performance.

Antes de alterar arquivos, apresente um plano curto.
Depois execute as alterações.
```

---

## 17. Critérios de Aceite

O projeto será considerado inicializado corretamente quando:

- `docker compose up -d --build` subir PostgreSQL, backend e frontend;
- backend responder em `http://localhost:3333/health`;
- frontend abrir em `http://localhost:5178`;
- Prisma estiver configurado;
- a tela inicial exibir o Kanban de pedidos;
- a paleta dark estiver aplicada;
- a estrutura backend/frontend/mobile estiver separada;
- não existir monorepo;
- o mobile estiver preparado com Capacitor apontando para `../frontend/dist`.

---

## 18. Direção Final

O PedidoÁgil deve ser tratado como um produto profissional para operação real de lanchonete.

A prioridade é:

```text
Agilidade operacional > clareza visual > baixo consumo de recursos > beleza visual
```

Visual bonito é importante, mas o sistema precisa ser rápido, leve e fácil de operar durante o pico de atendimento.
