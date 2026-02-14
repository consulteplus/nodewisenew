# Credentials & Configuration Requirements

To proceed with the backend integration and deployment, the following credentials will be required. Please fill these in or provide them to the next agent.

## Supabase
The backend will need to connect to your Supabase project.
- **Project URL**: (e.g., `https://xyz.supabase.co`)
- **Anon Key** (Public): For frontend/client-side (if applicable, though we are moving logic to backend).
- **Service Role Key** (Secret): For the Node.js backend to bypass RLS and manage data securely. **Do not expose this in Frontend.**

## Hostinger (VPS/Node.js Hosting)
For deployment:
- **SSH Host/IP**:
- **SSH Username**:
- **SSH Key/Password**:
- **Deploy Path**: (e.g., `/home/u123/domains/example.com/public_html` or `/var/www/app`)

## Environment Variables (.env) template
We will create a `.env` file in the `backend` folder with these keys:

```bash
PORT=3000
SUPABASE_URL=your_project_url
SUPABASE_SERVICE_KEY=your_service_role_key
# CORS config if needed
FRONTEND_URL=http://localhost:5173
```
