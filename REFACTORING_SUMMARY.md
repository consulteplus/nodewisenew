# Refactoring & Architecture Summary

## 1. Overview
This project has undergone a significant architectural refactoring, transitioning from a monolithic client-side Vue.js application to a **Monorepo** structure with a clear separation of concerns:
- **Frontend**: Vue.js 3 + Vite + TailwindCSS (Presentation Layer).
- **Backend**: Node.js + Express (Business Logic, Proxy, Persistence).

## 2. Directory Structure
The root directory now contains two main folders:

```
/
├── frontend/       # Old 'src' moved here. Vite application.
│   ├── src/
│   │   ├── store.js       # Refactored to fetch data from backend API
│   │   ├── services/      # API clients (axios /api/...)
│   │   └── ...
│   ├── vite.config.js     # Configured with Server Proxy (/api -> localhost:3000)
│   └── ...
│
├── backend/        # New Express application.
│   ├── src/
│   │   ├── index.js       # Entry point, CORS, Proxy serving
│   │   ├── controllers/   # Request handlers
│   │   ├── services/      # Business logic (Strategy, Unipile, Supabase)
│   │   ├── routes/        # API definitions
│   │   └── data/          # JSON data files (migrated from frontend)
│   ├── .env               # Secrets (Supabase, Unipile) - NEEDS CONFIGURATION
│   └── SUPABASE_SCHEMA.sql # Database definition
│
└── CREDENTIALS_REQUIRED.md # Instructions for required keys
```

## 3. Key Implemented Changes

### A. API Layer & Business Logic
We moved critical business logic from the frontend `store.js` to the backend to secure credentials and centralize processing.

1.  **Strategy Service** (`backend/src/services/strategyService.js`):
    -   Handles logic for the Dashboard (Inbound/Outbound/Funnel data).
    -   **Post Generation**: The logic to generate "Simulated Posts" from topics was moved here.
    -   **Data Source**: Currently reads from local JSON files, but structured to easily switch to a DB.

2.  **Unipile Integration** (`backend/src/services/unipileService.js`):
    -   **Security Upgrade**: `UNIPILE_TOKEN` and `DSN` are now stored in `backend/.env`.
    -   The frontend no longer holds these keys; it requests data via `/api/unipile/...`.

3.  **Persistence** (`backend/src/services/supabaseClient.js` & `persistenceService.js`):
    -   Intended to replace `localStorage` for Pipeline State and Settings.
    -   **Resilience**: The `supabaseClient` has a "soft fail" mechanism. If `.env` credentials are missing, it logs a warning and mocks the client to prevent server crashes during development.

### B. Frontend Adaptations
-   **Vite Proxy**: Configured `server.proxy` in `vite.config.js` to forward all `/api` requests to `http://localhost:3000`.
-   **Store Refactor**: `store.js` now has an `init()` action that fetches initial state from the backend.
-   **Safe Initialization**: Added safe defaults to `store.js` (e.g., initializing `strategy.funnel` structure) to prevent render errors while data is loading or if the backend returns incomplete structure.

## 4. How to Run
You need to run both the frontend and backend servers.

1.  **Backend**:
    ```bash
    cd backend
    npm run dev
    # Runs on port 3000
    ```

2.  **Frontend**:
    ```bash
    cd frontend
    npm run dev
    # Runs on port 5173/5174 (Proxies /api to 3000)
    ```

## 5. Current State & Next Steps for AI Agent
-   **Status**: The app is fully functional in "Demo Mode". Data is read from JSONs, and persistence is mocked in memory/fails silently if Supabase is not connected.
-   **Immediate Action Required**:
    1.  **Credentials**: Populate `backend/.env` with real Supabase URL/Key and Unipile Token.
    2.  **Database**: Execute the SQL in `backend/SUPABASE_SCHEMA.sql` to create `pipeline` and `settings` tables.
    3.  **Deployment**: Refer to `backend/DEPLOY.md` for Hostinger VPS deployment instructions (PM2 + Build + Env).

## 6. Known Issues / Notes
-   If the Dashboard graphs appear empty or break, verify that `backend/src/services/strategyService.js` is correctly reading the JSON files.
-   The frontend `store.js` handles logical merging of fetched data; ensure any new backend endpoints maintain the expected JSON structure (especially `funnel` objects).
