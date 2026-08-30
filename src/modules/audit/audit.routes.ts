import type { FastifyInstance } from 'fastify';
import { authenticate } from '@/middleware/authenticate.js';
import { authorize } from '@/middleware/authorize.js';
import { listAuditHandler } from './audit.controller.js';

export async function auditRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);

  app.get('/', {
    preHandler: [authorize('audit.read')],
    schema: {
      tags: ['Audit'],
      summary: 'List audit log entries with filters and pagination',
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
          action: { type: 'string' },
          actorId: { type: 'string', format: 'uuid' },
          resource: { type: 'string' },
          from: { type: 'string', format: 'date-time' },
          to: { type: 'string', format: 'date-time' },
        },
      },
    },
    handler: listAuditHandler,
  });
}
