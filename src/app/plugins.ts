import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { FastifyInstance } from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifyHelmet from '@fastify/helmet';
import fastifyRateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import { env } from '@/config/env.js';
import { RATE_LIMITS } from '@/config/constants.js';
import { registerSwagger } from '@/plugins/swagger.js';
import { requestMetrics } from '@/middleware/request-metrics.js';
import { getRedis, isRedisConnected } from '@/infrastructure/redis/client.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicPath = path.resolve(__dirname, '../../public');

/**
 * Register all global Fastify plugins: CORS, security headers,
 * static assets, rate limiting, request ID, Swagger, and metrics hooks.
 */
export async function registerPlugins(app: FastifyInstance): Promise<void> {
  // ── CORS ────────────────────────────────────────────
  await app.register(fastifyCors, {
    origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
    credentials: true,
  });

  // ── Security headers ────────────────────────────────
  await app.register(fastifyHelmet, {
    // Allow Swagger UI and local documentation demo assets
    contentSecurityPolicy: false,
  });

  // ── Static Assets (Brand & Demo interface) ──────────
  await app.register(fastifyStatic, {
    root: publicPath,
    prefix: '/',
  });

  // ── Global rate limiting ────────────────────────────
  await app.register(fastifyRateLimit, {
    max: RATE_LIMITS.API.max,
    timeWindow: RATE_LIMITS.API.windowMs,
    // Use Redis for distributed rate limiting when available
    ...(isRedisConnected()
      ? {
          redis: getRedis(),
        }
      : {}),
    errorResponseBuilder: (_request, context) => ({
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: `Too many requests. Limit: ${context.max} per ${context.after}`,
      },
    }),
  });

  // ── Request ID ──────────────────────────────────────
  // Fastify generates request IDs by default. We accept client-provided IDs too.
  app.addHook('onRequest', async (request, reply) => {
    const clientId = request.headers['x-request-id'];
    if (typeof clientId === 'string' && clientId.length > 0) {
      request.id = clientId;
    }
    void reply.header('X-Request-ID', request.id);
  });

  // ── OpenAPI / Swagger ───────────────────────────────
  await registerSwagger(app);

  // ── Request metrics ─────────────────────────────────
  await requestMetrics(app);
}
