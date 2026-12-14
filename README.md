# Employee Manager

A straightforward employee record management application built with React, Vite, Node.js, Express and MySQL.

## Requirements

- Node.js 22.12 or newer
- MySQL 8

## Setup (Windows PowerShell)

1. Open this folder in VS Code.
2. Install dependencies:

   ```powershell
   npm install
   ```

3. Create your local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Edit `.env` and set your MySQL password. Generate a JWT secret with:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

   Paste the generated value into `JWT_SECRET` in `.env`. Keep `.env` private and do not commit it.

5. Create the database and tables:

   ```powershell
   npm run db:init
   ```

6. Start the frontend and backend:

   ```powershell
   npm run dev
   ```

7. Open http://localhost:5173.

Create the first account, then set `ALLOW_REGISTRATION=false` in `.env` and restart the app to disable public registration.

## Production

```powershell
npm run build
npm start
```

Open http://localhost:4000.

## Notes

The interface uses a restrained light-green and white theme. Existing login, registration, employee CRUD, search, sorting and pagination behavior is retained. This is a project baseline; review authorization rules, deployment configuration, backups and security testing before using real employee data.
