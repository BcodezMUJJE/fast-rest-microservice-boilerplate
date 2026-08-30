import type { FastifyInstance } from 'fastify';
import { httpRequestDuration, httpRequestsTotal, httpActiveRequests } from '@/infrastructure/metrics/metrics.js';

/**
 * Registers hooks to track request metrics (duration, count, active connections).
 */
export async function requestMetrics(app: FastifyInstance): Promise<void> {
  app.addHook('onRequest', async (_request, _reply) => {
    httpActiveRequests.inc();
  });

  app.addHook('onResponse', async (request, reply) => {
    httpActiveRequests.dec();

    const routeUrl = request.routeOptions?.url ?? request.url;
    const labels = {
      method: request.method,
      route: routeUrl,
      status_code: reply.statusCode.toString(),
    };

    httpRequestsTotal.inc(labels);
    httpRequestDuration.observe(labels, reply.elapsedTime / 1000);
  });
}
