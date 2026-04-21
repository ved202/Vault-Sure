# VaultSure

VaultSure is a simple full-stack app (React + Node/Express + MySQL) for customer document submission and staff review.

## Repo Layout

```
VaultSure/
  vaultsure-frontend/   # React app
  vaultsure-backend/    # Node/Express API
```

## Prerequisites

- Node.js (LTS recommended)
- MySQL (8.x recommended)

## Quickstart (Local)

1) Create the database schema

```bash
cd VaultSure
mysql -u root -p < vaultsure-backend/config/schema.sql
```

2) Configure the backend environment

- Copy `VaultSure/vaultsure-backend/.env.example` to `VaultSure/vaultsure-backend/.env`
- Update DB values and `JWT_SECRET`

3) Start the backend (Terminal 1)

```bash
cd VaultSure/vaultsure-backend
npm install
npm run dev
```

Backend runs at `http://localhost:5000`.

4) Start the frontend (Terminal 2)

```bash
cd VaultSure/vaultsure-frontend
npm install
npm start
```

Frontend runs at `http://localhost:3000`.

If you need to change the API base URL, edit `VaultSure/vaultsure-frontend/src/api.js`.

## Demo Accounts

| Role     | Email             | Password |
|----------|-------------------|----------|
| Customer | customer@demo.com | demo123  |
| Staff    | staff@demo.com    | demo123  |

## Notes (Security / GitHub)

- Do not commit secrets: `VaultSure/vaultsure-backend/.env` is ignored by git.
- User uploads are stored under `VaultSure/vaultsure-backend/uploads/` and are ignored by git.

## Tech Stack

- Frontend: React, Bootstrap 5, React Router
- Backend: Node.js, Express, MySQL2, JWT, bcryptjs, Multer
- Database: MySQL (`vaultsure_db`)

## More Details

See `VaultSure/README.md` for additional setup notes.

