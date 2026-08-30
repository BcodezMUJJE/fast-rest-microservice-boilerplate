# Docker & Containerization

The boilerplate includes production-optimized Docker files and local orchestration with Docker Compose.

---

## 1. Local Orchestration (Docker Compose)

Start all services (Fastify API, PostgreSQL, Redis) with a single command:

```bash
docker compose up -d
```

### Services Started:

| Service | Image | Exposed Port | Purpose |
| :--- | :--- | :--- | :--- |
| **`api`** | Built from `Dockerfile` | `4000` | Fastify Node.js API |
| **`postgres`** | `postgres:16-alpine` | `5432` | PostgreSQL Database |
| **`redis`** | `redis:7-alpine` | `6379` | Redis Cache & Rate Limiting |

---

## 2. Dockerfile Multi-Stage Build

The `Dockerfile` utilizes a 3-stage build process for minimal production image footprint and security:

1. **`deps` stage**: Installs production dependencies and generates Prisma client.
2. **`builder` stage**: Compiles TypeScript to JavaScript (`dist/`) and bundles path aliases.
3. **`runner` stage**:
   * Uses minimal `node:22-alpine`
   * Runs as an unprivileged non-root user (`appuser`, UID 1001)
   * Includes built-in `HEALTHCHECK` hitting `/api/v1/health/live`
   * Automatically executes `prisma migrate deploy` on container startup
