import Fastify from 'fastify';
import { env } from '@/config/env.js';
import { logger } from '@/infrastructure/logger/logger.js';
import { connectDatabase, disconnectDatabase } from '@/infrastructure/database/prisma.js';
import { getRedis, disconnectRedis } from '@/infrastructure/redis/client.js';
import { registerPlugins } from '@/app/plugins.js';
import { registerRoutes } from '@/app/routes.js';
import { errorHandler } from '@/errors/error-handler.js';

/**
 * Build and configure the Fastify application instance.
 */
export async function buildServer() {
  const app = Fastify({
    logger: false, // We use our own Pino logger
    requestIdHeader: 'x-request-id',
    genReqId: () => crypto.randomUUID(),
    bodyLimit: 1_048_576, // 1 MiB
  });

  // Request/response logging via our structured logger
  app.addHook('onRequest', async (request) => {
    logger.info(
      { requestId: request.id, method: request.method, url: request.url },
      'Incoming request',
    );
  });

  app.addHook('onResponse', async (request, reply) => {
    logger.info(
      {
        requestId: request.id,
        method: request.method,
        url: request.url,
        statusCode: reply.statusCode,
        duration: `${reply.elapsedTime.toFixed(1)}ms`,
      },
      'Request completed',
    );
  });

  // Central error handler
  app.setErrorHandler(errorHandler);

  // Register plugins and routes
  await registerPlugins(app);
  await registerRoutes(app);

  return app;
}

/**
 * Start the server with full infrastructure setup and graceful shutdown handling.
 */
export async function startServer(): Promise<void> {
  try {
    // Initialize infrastructure
    await connectDatabase();
    getRedis(); // Initialize Redis connection

    // Build and start Fastify
    const app = await buildServer();

    await app.listen({ port: env.PORT, host: env.HOST });

    logger.info(`Server listening on http://${env.HOST}:${env.PORT}`);
    logger.info(`API docs available at http://${env.HOST}:${env.PORT}/docs`);

    // ── Graceful shutdown ───────────────────────────────
    const shutdown = async (signal: string) => {
      logger.info(`${signal} received, starting graceful shutdown...`);

      try {
        await app.close();
        logger.info('Fastify closed');

        await disconnectDatabase();
        await disconnectRedis();

        logger.info('Graceful shutdown complete');
        process.exit(0);
      } catch (err) {
        logger.error({ err }, 'Error during shutdown');
        process.exit(1);
      }
    };

    process.on('SIGTERM', () => void shutdown('SIGTERM'));
    process.on('SIGINT', () => void shutdown('SIGINT'));
  } catch (err) {
    logger.fatal({ err }, 'Failed to start server');
    process.exit(1);
  }
}
