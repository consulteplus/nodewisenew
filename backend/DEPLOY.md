# Deployment Guide (Hostinger/VPS)

This project is a monorepo setup with a Vue.js frontend and an Express.js backend.

## Prerequisites
- Node.js (v18+)
- NPM
- Git
- Access to Hostinger VPS or CLI
- Supabase Project Credentials

## Deployment Steps

1. **Clone/Pull Repository**
   ```bash
   cd /var/www/nodewise # or your path
   git pull origin refactor/estrutura-backend
   ```

2. **Install Dependencies**
   ```bash
   # Root (optional if you have root scripts)
   # Backend
   cd backend
   npm install
   
   # Frontend
   cd ../frontend
   npm install
   ```

3. **Build Frontend**
   ```bash
   cd ../frontend
   npm run build
   ```
   This creates `frontend/dist` with the static files.

4. **Configure Backend Environment**
   Create/Update `backend/.env` with your production secrets:
   ```env
   PORT=3000
   NODE_ENV=production
   SUPABASE_URL=...
   SUPABASE_SERVICE_KEY=...
   UNIPILE_DSN=...
   UNIPILE_TOKEN=...
   ```

5. **Start Backend**
   Use PM2 to keep the app running:
   ```bash
   cd ../backend
   pm2 start src/index.js --name "nodewise-backend"
   ```
   
   The backend is configured to serve the `frontend/dist` files when `NODE_ENV=production`.
   So accessing `http://your-server-ip:3000` will show the app.

6. **Reverse Proxy (Optional but Recommended)**
   Set up Nginx or Apache to proxy port 80/443 to port 3000.

## Development
- Run Backend: `cd backend && npm run dev`
- Run Frontend: `cd frontend && npm run dev`
