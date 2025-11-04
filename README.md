# wikiProject

This repository now includes a TypeScript-based Node.js backend that exposes REST endpoints for Oracle Database queries. The backend lives in the [`backend/`](backend/) directory and can be started independently from the rest of the project.

## Backend quick start

1. Install dependencies (internet access required):
   ```bash
   cd backend
   npm install
   ```
2. Configure the Oracle credentials and runtime options via environment variables. See [`backend/README.md`](backend/README.md) for the full list.
3. Launch the development server:
   ```bash
   npm run dev
   ```
4. Build and run the production bundle:
   ```bash
   npm run build
   npm start
   ```

Refer to the backend README for details on Oracle driver prerequisites, available endpoints, and programmatic usage.
