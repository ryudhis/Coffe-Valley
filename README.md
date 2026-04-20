# Coffee Valley

Internal management and catalog portal for Coffee Valley operations.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS v4, Vite |
| Backend | Golang, Gin |
| Database | PostgreSQL |
| Auth | JWT (HTTP-only cookie) |

## Features

- **Login**: Session-based authentication with JWT
- **Dashboard**: Bean of the Day with sale price
- **Catalog**: Full inventory of Indonesian coffee beans
- **Distributors**: List, add, and edit distribution partners
- **Upload**: Internal document library with file upload

## Project Structure

```
Coffe Valley/
├── backend/        # Golang REST API
│   ├── cmd/server/
│   ├── internal/
│   │   ├── config/
│   │   ├── database/
│   │   ├── handlers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── router/
│   └── .env
└── frontend/       # React + Vite
    └── src/
        ├── api/
        ├── components/
        ├── context/
        └── pages/
```

## Getting Started

### Prerequisites

- Go 1.21+
- Node.js 18+
- PostgreSQL

### Setup

**1. Create the database**

```bash
psql -U postgres -c "CREATE DATABASE coffeevalley"
```

**2. Configure the backend**

Copy `.env.example` to `.env` and fill in your values:

```bash
cp backend/.env.example backend/.env
```

**3. Run the backend**

```bash
cd backend
go run ./cmd/server/main.go
```

The server will auto-migrate tables and seed initial data on first run.

**4. Run the frontend**

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Default Credentials

| Field | Value |
|---|---|
| User ID | `admin` |
| Password | `admin123` |

## API

Base URL: `http://localhost:8080/api`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Login |
| POST | `/auth/logout` | Logout |
| GET | `/auth/me` | Current user |
| GET | `/beans/daily` | Bean of the Day |
| GET | `/beans` | All beans |
| GET | `/distributors` | List distributors |
| POST | `/distributors` | Add distributor |
| PUT | `/distributors/:id` | Update distributor |
| GET | `/uploads` | List documents |
| POST | `/uploads` | Upload document |

## Re-seeding Data

To reset and re-seed the database:

```bash
psql -U postgres -d coffeevalley -c "TRUNCATE daily_bean, beans, distributors RESTART IDENTITY CASCADE;"
```

Then restart the backend, it will re-seed automatically.
