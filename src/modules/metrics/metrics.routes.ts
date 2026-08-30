import type { FastifyInstance } from 'fastify';
import { getMetrics } from '@/infrastructure/metrics/metrics.js';

export async function metricsRoutes(app: FastifyInstance): Promise<void> {
  app.get('/metrics', {
    schema: {
      tags: ['Metrics'],
      summary: 'Prometheus-compatible metrics endpoint',
      hide: true, // Don't show in Swagger by default
    },
    handler: async (_request, reply) => {
      const metrics = await getMetrics();
      void reply.header('Content-Type', 'text/plain; version=0.0.4').send(metrics);
    },
  });
}
