# NodeWise - Monorepo

Plataforma de automação de marketing e vendas B2B com arquitetura separada em Backend (Express) e Frontend (Vue 3).

## 📁 Estrutura do Projeto

```
nodewise/
├── backend/          # API Node.js + Express
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── routes/
│   │   └── data/
│   └── package.json
│
├── frontend/         # Vue 3 + Vite + TailwindCSS
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   └── store.js
│   └── package.json
│
└── README.md
```

## 🚀 Como Rodar

### 1. Backend (Terminal 1)

```bash
cd backend
npm install
npm run dev
```

O backend rodará em `http://localhost:3000`

### 2. Frontend (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```

O frontend rodará em `http://localhost:5173` (ou 5174)

## ⚙️ Configuração

### Backend - Variáveis de Ambiente

Crie um arquivo `backend/.env`:

```env
PORT=3000
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SERVICE_KEY=sua-chave-service-role
FRONTEND_URL=http://localhost:5173
```

### Banco de Dados (Opcional)

Se quiser usar persistência com Supabase:

1. Crie uma conta em [supabase.com](https://supabase.com)
2. Crie um novo projeto
3. Execute o SQL em `backend/SUPABASE_SCHEMA.sql`
4. Configure as credenciais no `.env`

**Sem banco:** O app funciona em modo demo com dados mock.

## 📚 Documentação

- **REFACTORING_SUMMARY.md** - Detalhes da arquitetura
- **CREDENTIALS_REQUIRED.md** - Credenciais necessárias
- **backend/DEPLOY.md** - Instruções de deploy

## 🛠️ Stack Tecnológica

### Backend
- Node.js + Express
- Supabase (PostgreSQL)
- Unipile API (integrações)

### Frontend
- Vue 3
- Vite
- TailwindCSS
- Lucide Icons

## 📦 Módulos

- **Strategy** - Dashboard e análises
- **Inbound** - Marketing de conteúdo
- **Outbound** - Prospecção ativa
- **CRM/Vendas** - Pipeline de vendas

## 🔗 Endpoints da API

- `GET /api/strategy/dashboard` - Dados do dashboard
- `GET /api/strategy/posts` - Posts gerados
- `GET /api/unipile/accounts` - Contas conectadas
- `GET /api/pipeline/:userId` - Estado do pipeline
- `POST /api/settings/:userId` - Salvar configurações

## 📝 Notas

- O frontend faz proxy de `/api` para o backend via Vite
- Dados são mockados em `backend/src/data/*.json`
- Persistência opcional via Supabase
