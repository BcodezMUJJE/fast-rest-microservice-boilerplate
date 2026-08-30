import type { FastifyInstance } from 'fastify';
import { getPrisma } from '@/infrastructure/database/prisma.js';
import { isRedisConnected } from '@/infrastructure/redis/client.js';

export async function healthRoutes(app: FastifyInstance): Promise<void> {
  // ── GET / ─ Overall health ────────────────────────────
  app.get('/', {
    schema: {
      tags: ['Health'],
      summary: 'Overall service health',
    },
    handler: async (_request, reply) => {
      const db = await checkDatabase();
      const redis = checkRedis();

      const healthy = db.status === 'ok' && redis.status === 'ok';

      void reply.status(healthy ? 200 : 503).send({
        status: healthy ? 'healthy' : 'degraded',
        timestamp: new Date().toISOString(),
        checks: { database: db, redis },
      });
    },
  });

  // ── GET /live ─ Liveness probe ────────────────────────
  app.get('/live', {
    schema: {
      tags: ['Health'],
      summary: 'Liveness probe (always returns 200 if the process is running)',
    },
    handler: async (_request, reply) => {
      void reply.status(200).send({
        status: 'alive',
        timestamp: new Date().toISOString(),
      });
    },
  });

  // ── GET /ready ─ Readiness probe ──────────────────────
  app.get('/ready', {
    schema: {
      tags: ['Health'],
      summary: 'Readiness probe (checks database and Redis)',
    },
    handler: async (_request, reply) => {
      const db = await checkDatabase();
      const redis = checkRedis();
      const ready = db.status === 'ok' && redis.status === 'ok';

      void reply.status(ready ? 200 : 503).send({
        status: ready ? 'ready' : 'not_ready',
        timestamp: new Date().toISOString(),
        checks: { database: db, redis },
      });
    },
  });

  // ── GET /database ─────────────────────────────────────
  app.get('/database', {
    schema: {
      tags: ['Health'],
      summary: 'Database connectivity check',
    },
    handler: async (_request, reply) => {
      const db = await checkDatabase();
      void reply.status(db.status === 'ok' ? 200 : 503).send(db);
    },
  });

  // ── GET /redis ────────────────────────────────────────
  app.get('/redis', {
    schema: {
      tags: ['Health'],
      summary: 'Redis connectivity check',
    },
    handler: async (_request, reply) => {
      const redis = checkRedis();
      void reply.status(redis.status === 'ok' ? 200 : 503).send(redis);
    },
  });
}

async function checkDatabase(): Promise<{ status: string; latencyMs?: number }> {
  try {
    const start = performance.now();
    await getPrisma().$queryRaw`SELECT 1`;
    const latencyMs = Math.round(performance.now() - start);
    return { status: 'ok', latencyMs };
  } catch {
    return { status: 'error' };
  }
}

function checkRedis(): { status: string } {
  return { status: isRedisConnected() ? 'ok' : 'error' };
}
