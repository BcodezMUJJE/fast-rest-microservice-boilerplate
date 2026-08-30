# Getting Started

This guide walks through cloning, configuring, running, and testing the Fast REST Microservice Boilerplate.

## Prerequisites

* **Node.js**: v22.x or v24.x LTS
* **npm**: v10.x or v11.x
* **PostgreSQL**: v15 or higher (or Docker)
* **Redis**: v7.x or higher (or Docker)
* **Docker & Docker Compose** (optional for local containerized run)

---

## 1. Installation

```bash
git clone https://github.com/BcodezMUJJE/fast-rest-microservice-boilerplate.git
cd fast-rest-microservice-boilerplate
npm install
```

---

## 2. Environment Configuration

Copy the example configuration file:

```bash
cp .env.example .env
```

Review and update the variables in `.env` as needed:

```env
NODE_ENV=development
PORT=4000
HOST=0.0.0.0

DATABASE_URL="postgresql://postgres:postgres@localhost:5432/fastrest?schema=public"
REDIS_URL="redis://localhost:6379"

JWT_ACCESS_SECRET="your-256-bit-access-secret-here"
JWT_REFRESH_SECRET="your-256-bit-refresh-secret-here"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

CORS_ORIGIN="http://localhost:3000"
LOG_LEVEL="debug"
```

---

## 3. Database Setup & Seed

Generate the Prisma client:

```bash
npm run db:generate
```

Run database migrations:

```bash
npm run db:migrate
```

Seed initial roles, permissions, and synthetic test users:

```bash
npm run db:seed
```

Default seeded accounts (password: `P@ssw0rd123!`):

| Email | Role | Capabilities |
| :--- | :--- | :--- |
| `kwame.asante@example.com` | `SUPER_ADMIN` | All system permissions |
| `amina.nansubuga@example.com` | `ADMIN` | User management, audit logs, API keys |
| `carlos.medina@example.com` | `USER` | Standard profile access |
| `sofia.lindgren@example.com` | `USER` | Standard profile access |

---

## 4. Running the Application

### Development Mode (with hot reload via tsx)

```bash
npm run dev
```

The API starts on `http://localhost:4000`.

### Production Build & Run

```bash
npm run build
npm start
```

---

## 5. Verifying the API

* **Interactive Swagger UI**: [http://localhost:4000/docs](http://localhost:4000/docs)
* **Health Check**: [http://localhost:4000/api/v1/health](http://localhost:4000/api/v1/health)
* **Prometheus Metrics**: [http://localhost:4000/metrics](http://localhost:4000/metrics)
