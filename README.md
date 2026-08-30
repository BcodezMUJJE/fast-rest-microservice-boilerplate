<p align="center">
  <img src="public/brand/logo.svg" alt="Fast REST Microservice Boilerplate Logo" width="560" />
</p>

<h1 align="center">Fast REST Microservice Boilerplate</h1>

<p align="center">
  <strong>A production-ready TypeScript foundation for secure, scalable REST APIs and microservices.</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.7+-3178C6.svg?logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://fastify.dev/"><img src="https://img.shields.io/badge/Fastify-5.2+-000000.svg?logo=fastify&logoColor=white" alt="Fastify" /></a>
  <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-16-4169E1.svg?logo=postgresql&logoColor=white" alt="PostgreSQL" /></a>
  <a href="https://redis.io/"><img src="https://img.shields.io/badge/Redis-7-DC382D.svg?logo=redis&logoColor=white" alt="Redis" /></a>
  <a href="https://www.prisma.io/"><img src="https://img.shields.io/badge/Prisma-6-2D3748.svg?logo=prisma&logoColor=white" alt="Prisma" /></a>
</p>

---

## Overview

Starting a production-grade backend service requires setting up authentication, database migrations, caching, rate limiting, request validation, structured logging, error handling, Docker configurations, and API documentation.

This starter provides a structured Fastify API with PostgreSQL, Prisma, Redis, and JWT authentication. It handles the repetitive setup involved in starting a new backend service while leaving the application-specific business logic to the developer.

Use this repository as a starting point for:

* SaaS applications and multi-tenant backends
* Mobile and web application APIs
* Enterprise microservices and internal platforms
* E-commerce and transactional business systems

---

## Features

* **High Performance**: Built on Fastify 5 with asynchronous plugin architecture.
* **Strict TypeScript**: Type safety across configuration, models, middleware, and route handlers.
* **Authentication**: Stateless JWT access tokens (15m) with rotating, revocable refresh tokens (7d) in PostgreSQL.
* **Token Reuse Detection**: Immediate automatic revocation of all user sessions upon detection of revoked refresh token reuse.
* **Password Security**: Argon2id hashing with security-tuned memory and time cost parameters.
* **Role-Based Access Control (RBAC)**: Granular permissions (`users.read`, `users.create`, `roles.update`, `audit.read`) decoupled from role names.
* **Relational Database**: PostgreSQL with Prisma ORM migrations and database seed script.
* **Redis Caching & Rate Limiting**: Cache-aside caching on high-frequency endpoints with automatic invalidation and graceful fallback when Redis is offline.
* **Central Error Handling**: Standardized error response envelope with typed error hierarchy (`ValidationError`, `NotFoundError`, `ConflictError`, etc.).
* **Request Validation**: Strongly typed schema validation with Zod.
* **Interactive Documentation**: Auto-generated OpenAPI 3.1 specifications available at `/docs` (Swagger UI).
* **Observability & Metrics**: Structured Pino logging with sensitive data redaction and Prometheus `/metrics` endpoint.
* **Containerization**: Multi-stage non-root `Dockerfile` and `docker-compose.yml` orchestrating API, PostgreSQL, and Redis.
* **Comprehensive Testing**: Unit and integration test suite configured with Vitest.

---

## Architecture

```mermaid
graph TD
    Client[Client Application] -->|HTTP / HTTPS| Gateway[Fastify API Engine]
    
    subgraph Fastify Application
        Gateway --> Helmet[Helmet Security Headers]
        Helmet --> RateLimiter[Redis Rate Limiter]
        RateLimiter --> AuthMiddleware[JWT & RBAC Middleware]
        AuthMiddleware --> Routes[API Route Handlers /api/v1/*]
        
        Routes --> Controllers[Module Controllers]
        Controllers --> Services[Domain Services]
    end
    
    subgraph Data & Infrastructure
        Services -->|Query / Mutate| Prisma[Prisma ORM Client]
        Services -->|Cache-Aside / Invalidation| RedisClient[Redis Client]
        
        Prisma --> Postgres[(PostgreSQL Database)]
        RedisClient --> RedisServer[(Redis Instance)]
    end
    
    subgraph Observability
        Gateway --> Pino[Pino Structured Logger]
        Gateway --> Prom[Prometheus /metrics]
    end
```

---

## Technology Stack

| Layer | Technology | Description |
| :--- | :--- | :--- |
| **Runtime** | Node.js (>=22 LTS) | Fast, modern JavaScript runtime |
| **Language** | TypeScript 5.7+ | Strict mode with path aliases (`@/*`) |
| **HTTP Framework** | Fastify 5.2 | High throughput low-overhead REST framework |
| **Database** | PostgreSQL 16 | ACID transactional relational database |
| **ORM** | Prisma 6 | Type-safe schema, migrations, and query builder |
| **Caching & Rate Limiting** | Redis 7 + ioredis | In-memory cache and sliding-window rate limiter |
| **Authentication** | JWT + Argon2id | Short-lived tokens and memory-hard password hashing |
| **Validation** | Zod 3.24 | Schema validation for headers, params, query, body |
| **API Documentation** | OpenAPI 3.1 + Swagger UI | Interactive API documentation at `/docs` |
| **Observability** | Pino + prom-client | Structured logging and Prometheus metrics |
| **Testing** | Vitest 3 | Fast ESM-native unit and integration test runner |
| **Containerization** | Docker + Docker Compose | Multi-stage production container build |

---

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/BcodezMUJJE/fast-rest-microservice-boilerplate.git
cd fast-rest-microservice-boilerplate
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
```

### 4. Start local infrastructure with Docker Compose

```bash
docker compose up -d postgres redis
```

### 5. Run migrations & seed data

```bash
npm run db:migrate
npm run db:seed
```

### 6. Start development server

```bash
npm run dev
```

The server is available at `http://localhost:4000`.

* Interactive Documentation: [http://localhost:4000/docs](http://localhost:4000/docs)
* Health Status: [http://localhost:4000/api/v1/health](http://localhost:4000/api/v1/health)
* Prometheus Metrics: [http://localhost:4000/metrics](http://localhost:4000/metrics)

---

## Seed Accounts

The development database seed provisions four accounts (password: `P@ssw0rd123!`):

| Email | Role | Permissions |
| :--- | :--- | :--- |
| `kwame.asante@example.com` | `SUPER_ADMIN` | All system permissions |
| `amina.nansubuga@example.com` | `ADMIN` | `users.*`, `roles.read`, `audit.read`, `apikeys.manage` |
| `carlos.medina@example.com` | `USER` | `users.read` |
| `sofia.lindgren@example.com` | `USER` | `users.read` |

---

## API Endpoints

### Authentication (`/api/v1/auth`)

```bash
# Register a new user
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "elena.rostova@example.com",
    "password": "P@ssw0rd99!",
    "firstName": "Elena",
    "lastName": "Rostova"
  }'

# Login
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "kwame.asante@example.com",
    "password": "P@ssw0rd123!"
  }'

# Refresh session
curl -X POST http://localhost:4000/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "<YOUR_REFRESH_TOKEN>"
  }'
```

### User Management (`/api/v1/users`)

```bash
# List users with pagination and search
curl -X GET "http://localhost:4000/api/v1/users?page=1&limit=10&search=Amina" \
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>"

# Get user by ID (cached in Redis)
curl -X GET http://localhost:4000/api/v1/users/<USER_UUID> \
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>"
```

---

## Available Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `npm run dev` | `tsx watch src/index.ts` | Start development server with hot reload |
| `npm run build` | `tsc -p tsconfig.build.json && tsc-alias` | Compile TypeScript to JavaScript in `dist/` |
| `npm start` | `node dist/index.js` | Run compiled production server |
| `npm test` | `vitest run` | Execute test suite |
| `npm run test:coverage` | `vitest run --coverage` | Run tests with V8 coverage report |
| `npm run lint` | `eslint src/ tests/` | Run ESLint static analysis |
| `npm run lint:fix` | `eslint src/ tests/ --fix` | Automatically fix ESLint errors |
| `npm run typecheck` | `tsc --noEmit` | Check TypeScript types |
| `npm run db:generate` | `prisma generate` | Generate Prisma client bindings |
| `npm run db:migrate` | `prisma migrate dev` | Apply database migrations locally |
| `npm run db:seed` | `tsx prisma/seed.ts` | Seed database with synthetic data |
| `npm run db:studio` | `prisma studio` | Open visual database browser UI |

---

## Documentation

Detailed technical documentation is available in the [`docs/`](docs/) directory:

* [Brand Guidelines](docs/branding.md)
* [Getting Started](docs/getting-started.md)
* [Architecture Design](docs/architecture.md)
* [Authentication & Token Rotation](docs/authentication.md)
* [Role-Based Access Control (RBAC)](docs/authorization.md)
* [Database & Prisma Schemas](docs/database.md)
* [Redis Caching & Rate Limiting](docs/redis.md)
* [REST API Reference](docs/api.md)
* [Testing Guide](docs/testing.md)
* [Security Implementation](docs/security.md)
* [Docker & Compose Guide](docs/docker.md)
* [Production Deployment](docs/deployment.md)

---

## Contributing

Please review [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before submitting pull requests.

## Security

To report a security vulnerability, please follow the guidelines in [SECURITY.md](SECURITY.md).

## License

This project is licensed under the [MIT License](LICENSE).
