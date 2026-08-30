# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0] - 2026-08-30

### Added

- Fastify HTTP server with TypeScript strict mode
- PostgreSQL database with Prisma ORM
- Redis caching with graceful degradation
- JWT authentication with access/refresh token strategy
- Refresh token rotation with reuse detection
- Role-based access control (RBAC) with 4 roles and 8 permissions
- User management module (CRUD, pagination, search, filtering, sorting)
- Roles and permissions management module
- Audit logging for security-relevant events
- API key support with hashed storage and single-reveal creation
- Health check endpoints (overall, liveness, readiness, database, Redis)
- Prometheus metrics endpoint
- Rate limiting on authentication endpoints
- Request ID tracking (X-Request-ID)
- Structured logging with Pino and sensitive field redaction
- Security headers via Helmet
- CORS configuration through environment variables
- Zod-based request validation
- OpenAPI/Swagger documentation at /docs
- Environment validation at startup
- Graceful shutdown handling (SIGTERM/SIGINT)
- Docker and Docker Compose setup
- GitHub Actions CI pipeline
- Database seed with realistic synthetic data
- Unit, integration, and E2E test structure
- Project documentation
