# Production Deployment Guide

This guide describes deploying the Fast REST Microservice Boilerplate to container environments and cloud platforms.

---

## 1. Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Generate cryptographically strong `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (e.g. `openssl rand -hex 32`)
- [ ] Configure managed PostgreSQL with SSL (`DATABASE_URL=postgres://user:pass@host:5432/db?sslmode=require`)
- [ ] Configure managed Redis (`REDIS_URL=rediss://...`)
- [ ] Set exact allowed origins in `CORS_ORIGIN` (never `*` in production)
- [ ] Set `LOG_LEVEL=info` or `warn`
- [ ] Ensure reverse proxy or CDN provides TLS/SSL termination

---

## 2. Deploying via Docker

Build and push the production image:

```bash
docker build -t your-org/fast-rest-api:v0.1.0 .
docker push your-org/fast-rest-api:v0.1.0
```

Run container with environment configuration:

```bash
docker run -d \
  --name fast-rest-api \
  -p 4000:4000 \
  --env-file .env.production \
  your-org/fast-rest-api:v0.1.0
```

---

## 3. Platform Specific Guidance

### Railway / Render / Fly.io

1. Attach managed PostgreSQL and Redis plugins.
2. Link environment variables (`DATABASE_URL`, `REDIS_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`).
3. Set build command: `npm run build`
4. Set start command: `npx prisma migrate deploy && npm start`
5. Configure health check path: `/api/v1/health/live`
