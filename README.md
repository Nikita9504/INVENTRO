# INVENTRO - Inventory Management System

A complete inventory application built with React, Express.js, MySQL, REST APIs, bcrypt and JWT.

## Features

- Secure administrator login
- Dashboard summary cards
- Purchase, selling and expected-profit calculations
- Recharts dashboard charts with automatic database refresh
- Category dropdown and product/category filtering
- Purchase and selling prices
- Product create, read, update and delete operations
- Product search
- Stock in and stock out transactions
- Low-stock and out-of-stock indicators
- Transaction history

## Requirements

- Node.js 18 or newer
- npm
- MySQL 8 or compatible MySQL server

## Installation

### 1. Configure the backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
```

Edit `backend/.env` and set the MySQL username, password and administrator credentials.

### 2. Create the database and administrator

```powershell
npm run setup
```

This executes `backend/database/schema.sql` and creates the administrator only if it does not already exist.

The default credentials from `.env.example` are:

- Email: `admin@example.com`
- Password: `Admin123!`

Change these values before running setup for a real deployment.

The complete schema can also be imported manually:

```sql
SOURCE backend/database/schema.sql;
```

### 3. Start the backend

```powershell
npm start
```

The API will run at `http://localhost:5000`.

### 4. Configure and start the frontend

Open another terminal:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

Backend:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `PORT`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

Frontend:

- `VITE_API_URL`

## API Routes

- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/dashboard`
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
- `POST /api/stock/:id`
- `GET /api/stock/history`

All dashboard, product and stock routes require a bearer JWT.
