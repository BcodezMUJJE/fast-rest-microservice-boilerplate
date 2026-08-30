import type { FastifyInstance } from 'fastify';
import { authenticate } from '@/middleware/authenticate.js';
import { RATE_LIMITS } from '@/config/constants.js';
import {
  registerHandler,
  loginHandler,
  refreshHandler,
  logoutHandler,
  getMeHandler,
} from './auth.controller.js';

export async function authRoutes(app: FastifyInstance): Promise<void> {
  // ── POST /register ────────────────────────────────────
  app.post('/register', {
    config: {
      rateLimit: RATE_LIMITS.AUTH,
    },
    schema: {
      tags: ['Auth'],
      summary: 'Create a new user account',
      body: {
        type: 'object',
        required: ['email', 'password', 'firstName', 'lastName'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 8 },
          firstName: { type: 'string', minLength: 1 },
          lastName: { type: 'string', minLength: 1 },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: { type: 'object' },
            message: { type: 'string' },
          },
        },
      },
    },
    handler: registerHandler,
  });

  // ── POST /login ───────────────────────────────────────
  app.post('/login', {
    config: {
      rateLimit: RATE_LIMITS.AUTH,
    },
    schema: {
      tags: ['Auth'],
      summary: 'Authenticate with email and password',
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
        },
      },
    },
    handler: loginHandler,
  });

  // ── POST /refresh ─────────────────────────────────────
  app.post('/refresh', {
    config: {
      rateLimit: RATE_LIMITS.AUTH,
    },
    schema: {
      tags: ['Auth'],
      summary: 'Exchange a refresh token for new access and refresh tokens',
      body: {
        type: 'object',
        required: ['refreshToken'],
        properties: {
          refreshToken: { type: 'string' },
        },
      },
    },
    handler: refreshHandler,
  });

  // ── POST /logout ──────────────────────────────────────
  app.post('/logout', {
    preHandler: [authenticate],
    schema: {
      tags: ['Auth'],
      summary: 'Revoke a refresh token',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['refreshToken'],
        properties: {
          refreshToken: { type: 'string' },
        },
      },
    },
    handler: logoutHandler,
  });

  // ── GET /me ───────────────────────────────────────────
  app.get('/me', {
    preHandler: [authenticate],
    schema: {
      tags: ['Auth'],
      summary: 'Get the currently authenticated user profile',
      security: [{ bearerAuth: [] }],
    },
    handler: getMeHandler,
  });
}
