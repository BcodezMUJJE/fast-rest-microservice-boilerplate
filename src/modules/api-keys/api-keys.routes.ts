import type { FastifyInstance } from 'fastify';
import { authenticate } from '@/middleware/authenticate.js';
import { authorize } from '@/middleware/authorize.js';
import {
  createApiKeyHandler,
  listApiKeysHandler,
  revokeApiKeyHandler,
} from './api-keys.controller.js';

export async function apiKeyRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);

  app.post('/', {
    preHandler: [authorize('apikeys.manage')],
    schema: {
      tags: ['API Keys'],
      summary: 'Create a new API key (the secret is shown only once)',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          permissions: { type: 'array', items: { type: 'string' } },
          expiresInDays: { type: 'integer', minimum: 1 },
        },
      },
    },
    handler: createApiKeyHandler,
  });

  app.get('/', {
    preHandler: [authorize('apikeys.manage')],
    schema: {
      tags: ['API Keys'],
      summary: 'List your API keys (secrets are never shown)',
      security: [{ bearerAuth: [] }],
    },
    handler: listApiKeysHandler,
  });

  app.delete('/:id', {
    preHandler: [authorize('apikeys.manage')],
    schema: {
      tags: ['API Keys'],
      summary: 'Revoke an API key',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: { id: { type: 'string', format: 'uuid' } },
      },
    },
    handler: revokeApiKeyHandler,
  });
}
