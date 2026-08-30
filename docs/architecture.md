# Architecture

The boilerplate follows a modular layered architecture with clear separation of concerns.

```
Client Request
     │
     ▼
┌──────────────────────────────────────────────────────────┐
│ Fastify Application Gateway                              │
│ ┌──────────────────────────────────────────────────────┐ │
│ │ Global Plugins: Helmet, CORS, Rate Limit, Metrics    │ │
│ └──────────────────────────────────────────────────────┘ │
│ ┌──────────────────────────────────────────────────────┐ │
│ │ Middleware: Request-ID, Authenticate, Authorize (RBAC)│ │
│ └──────────────────────────────────────────────────────┘ │
│ ┌──────────────────────────────────────────────────────┐ │
│ │ Versioned Routes (/api/v1/*)                         │ │
│ └──────────────────────────────────────────────────────┘ │
└────────────────────────────┬─────────────────────────────┘
                             │
            ┌────────────────┴────────────────┐
            ▼                                 ▼
┌───────────────────────┐         ┌───────────────────────┐
│ Module Controllers    │         │ Module Controllers    │
│ (Input Validation Zod)│         │ (Input Validation Zod)│
└───────────┬───────────┘         └───────────┬───────────┘
            ▼                                 ▼
┌───────────────────────┐         ┌───────────────────────┐
│ Module Services       │         │ Module Services       │
│ (Domain & Auth Logic) │         │ (Domain & Auth Logic) │
└─────┬───────────┬─────┘         └─────┬───────────┬─────┘
      │           │                     │           │
      ▼           ▼                     ▼           ▼
┌───────────┐ ┌───────────┐       ┌───────────┐ ┌───────────┐
│  Prisma   │ │   Redis   │       │  Prisma   │ │   Redis   │
│ Client    │ │   Cache   │       │ Client    │ │   Cache   │
└─────┬─────┘ └─────┬─────┘       └─────┬─────┘ └─────┬─────┘
      │             │                   │             │
      ▼             ▼                   ▼             ▼
┌───────────┐ ┌───────────┐       ┌───────────┐ ┌───────────┐
│PostgreSQL │ │Redis Inst.│       │PostgreSQL │ │Redis Inst.│
│Database   │ │ (Cache/RL)│       │Database   │ │ (Cache/RL)│
└───────────┘ └───────────┘       └───────────┘ └───────────┘
```

---

## Directory Structure

```text
src/
├── app/                  # Fastify server bootstrap, plugin registry, route mounter
│   ├── plugins.ts        # CORS, Helmet, Rate Limit, Swagger, Metrics hooks
│   ├── routes.ts         # Central API route registration
│   └── server.ts         # Server lifecycle & graceful shutdown
├── config/               # Validated environment configuration & constants
│   ├── constants.ts      # Cache TTLs, rate limits, pagination presets
│   └── env.ts            # Type-safe Zod runtime env validator
├── errors/               # Central error hierarchy & Fastify error handler
│   ├── app-error.ts      # Custom domain errors (ValidationError, NotFoundError, etc.)
│   └── error-handler.ts  # Standardized error response formatter
├── infrastructure/       # Core external system clients
│   ├── database/         # Singleton Prisma client & connection manager
│   ├── logger/           # Pino structured logger with sensitive data redaction
│   ├── metrics/          # Prometheus metrics collectors
│   └── redis/            # ioredis client with retry & graceful cache degradation
├── middleware/           # Reusable route middleware
│   ├── authenticate.ts   # JWT access token validation
│   ├── authorize.ts      # RBAC permission & role validation
│   └── request-metrics.ts# HTTP latency & throughput instrumentation
├── modules/              # Domain feature modules
│   ├── api-keys/         # Service API key management (SHA-256 hashed)
│   ├── audit/            # Security & operations audit log querying
│   ├── auth/             # Registration, login, token rotation, session profile
│   ├── health/           # Liveness, readiness, DB, and Redis probes
│   ├── metrics/          # Prometheus /metrics endpoint
│   ├── roles/            # Role and permission assignment
│   └── users/            # User account CRUD, search, filter, pagination
├── plugins/              # Fastify plugin wrappers (Swagger OpenAPI)
├── types/                # Shared TypeScript interfaces & declarations
└── utils/                # Password hashing, JWT tokens, duration helpers
```

---

## Key Design Decisions

1. **Fastify over Express**: High throughput, built-in schema validation, first-class plugin encapsulation, and modern async hooks.
2. **Prisma over TypeORM**: Type-safe database queries, declarative migrations, schema-first design.
3. **Redis Cache-Aside with Graceful Degradation**: If Redis experiences downtime, read requests fall back directly to PostgreSQL rather than failing the client.
4. **Argon2id for Password Hashing**: Memory-hard hashing algorithm resistant to GPU cracking.
5. **Short-Lived Access Tokens (15m) + Rotating Refresh Tokens (7d)**: Stolen access tokens expire quickly; refresh token reuse triggers immediate revocation of all active sessions.
