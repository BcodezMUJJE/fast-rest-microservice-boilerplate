import type { FastifyInstance } from 'fastify';
import { authenticate } from '@/middleware/authenticate.js';
import { authorize } from '@/middleware/authorize.js';
import {
  listUsersHandler,
  getUserHandler,
  createUserHandler,
  updateUserHandler,
  deleteUserHandler,
} from './users.controller.js';

export async function userRoutes(app: FastifyInstance): Promise<void> {
  // All user routes require authentication
  app.addHook('preHandler', authenticate);

  // ── GET / ─────────────────────────────────────────────
  app.get('/', {
    preHandler: [authorize('users.read')],
    schema: {
      tags: ['Users'],
      summary: 'List users with pagination, search, and filters',
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
          search: { type: 'string' },
          status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'] },
          role: { type: 'string' },
          sort: { type: 'string', enum: ['createdAt', 'email', 'firstName', 'lastName', 'status'] },
          order: { type: 'string', enum: ['asc', 'desc'] },
        },
      },
    },
    handler: listUsersHandler,
  });

  // ── POST / ────────────────────────────────────────────
  app.post('/', {
    preHandler: [authorize('users.create')],
    schema: {
      tags: ['Users'],
      summary: 'Create a new user account',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['email', 'password', 'firstName', 'lastName'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 8 },
          firstName: { type: 'string' },
          lastName: { type: 'string' },
          roleNames: { type: 'array', items: { type: 'string' } },
        },
      },
    },
    handler: createUserHandler,
  });

  // ── GET /:id ──────────────────────────────────────────
  app.get('/:id', {
    preHandler: [authorize('users.read')],
    schema: {
      tags: ['Users'],
      summary: 'Get a user by ID',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
    handler: getUserHandler,
  });

  // ── PATCH /:id ────────────────────────────────────────
  app.patch('/:id', {
    preHandler: [authorize('users.update')],
    schema: {
      tags: ['Users'],
      summary: 'Update a user',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
      body: {
        type: 'object',
        properties: {
          firstName: { type: 'string' },
          lastName: { type: 'string' },
          status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'] },
          roleNames: { type: 'array', items: { type: 'string' } },
        },
      },
    },
    handler: updateUserHandler,
  });

  // ── DELETE /:id ───────────────────────────────────────
  app.delete('/:id', {
    preHandler: [authorize('users.delete')],
    schema: {
      tags: ['Users'],
      summary: 'Soft-delete a user',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
    handler: deleteUserHandler,
  });
}
