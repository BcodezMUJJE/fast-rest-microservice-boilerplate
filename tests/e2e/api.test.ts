import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildServer } from '@/app/server.js';
import { signAccessToken } from '@/utils/tokens.js';

describe('API End-to-End Suite', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildServer();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Health check endpoints', () => {
    it('liveness probe returns 200 alive', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/v1/health/live',
      });

      expect(response.statusCode).toBe(200);
      const json = JSON.parse(response.body);
      expect(json.status).toBe('alive');
      expect(json.timestamp).toBeDefined();
    });

    it('health endpoints return X-Request-ID response header', async () => {
      const customId = 'req-test-trace-12345';
      const response = await app.inject({
        method: 'GET',
        url: '/api/v1/health/live',
        headers: {
          'x-request-id': customId,
        },
      });

      expect(response.statusCode).toBe(200);
      expect(response.headers['x-request-id']).toBe(customId);
    });
  });

  describe('Prometheus Metrics endpoint', () => {
    it('serves Prometheus text metrics on /metrics', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/metrics',
      });

      expect(response.statusCode).toBe(200);
      expect(response.headers['content-type']).toContain('text/plain');
      expect(response.body).toContain('http_requests_total');
      expect(response.body).toContain('http_request_duration_seconds');
    });
  });

  describe('OpenAPI / Swagger endpoint', () => {
    it('serves Swagger documentation at /docs', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/docs/static/index.html',
      });

      // Swagger UI static asset or redirect
      expect([200, 302, 301]).toContain(response.statusCode);
    });
  });

  describe('Security and validation error handling', () => {
    it('rejects an invalid registration body with validation error', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: {
          email: 'invalid-email-address',
          password: '123', // too short, lacks complexity
        },
      });

      expect([400, 422]).toContain(response.statusCode);
      const json = JSON.parse(response.body);
      expect(json.success).toBe(false);
      expect(['VALIDATION_ERROR', 'FST_ERR_VALIDATION']).toContain(json.error.code);
    });

    it('rejects unauthenticated requests to protected endpoints with 401 Unauthorized', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/v1/users',
      });

      expect(response.statusCode).toBe(401);
      const json = JSON.parse(response.body);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe('AUTHENTICATION_ERROR');
    });

    it('rejects authenticated users lacking required permissions with 403 Forbidden', async () => {
      // Create a valid token for a user with only 'users.read' permission
      const token = signAccessToken({
        sub: '330e8400-e29b-41d4-a716-446655440099',
        email: 'viewer@example.com',
        roles: ['VIEWER'],
        permissions: ['users.read'], // No 'users.create'
      });

      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/users',
        headers: {
          authorization: `Bearer ${token}`,
        },
        payload: {
          email: 'newuser@example.com',
          password: 'P@ssw0rd123!',
          firstName: 'New',
          lastName: 'User',
        },
      });

      expect(response.statusCode).toBe(403);
      const json = JSON.parse(response.body);
      expect(json.success).toBe(false);
      expect(json.error.code).toBe('AUTHORIZATION_ERROR');
    });
  });
});
