import type { FastifyInstance } from 'fastify';
import { authenticate } from '@/middleware/authenticate.js';
import { authorize } from '@/middleware/authorize.js';
import {
  listRolesHandler,
  getRoleHandler,
  updateRolePermissionsHandler,
} from './roles.controller.js';

export async function roleRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);

  app.get('/', {
    preHandler: [authorize('roles.read')],
    schema: {
      tags: ['Roles'],
      summary: 'List all roles with their permissions',
      security: [{ bearerAuth: [] }],
    },
    handler: listRolesHandler,
  });

  app.get('/:id', {
    preHandler: [authorize('roles.read')],
    schema: {
      tags: ['Roles'],
      summary: 'Get a role by ID',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: { id: { type: 'string', format: 'uuid' } },
      },
    },
    handler: getRoleHandler,
  });

  app.patch('/:id/permissions', {
    preHandler: [authorize('roles.update')],
    schema: {
      tags: ['Roles'],
      summary: 'Update the permissions assigned to a role',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: { id: { type: 'string', format: 'uuid' } },
      },
      body: {
        type: 'object',
        required: ['permissionNames'],
        properties: {
          permissionNames: { type: 'array', items: { type: 'string' } },
        },
      },
    },
    handler: updateRolePermissionsHandler,
  });
}
