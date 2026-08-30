import { describe, it, expect } from 'vitest';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { authorize, authorizeRole } from '@/middleware/authorize.js';
import { AuthorizationError } from '@/errors/app-error.js';

function createMockRequest(user?: FastifyRequest['currentUser']): FastifyRequest {
  return { currentUser: user } as FastifyRequest;
}

const mockReply = {} as FastifyReply;

describe('Authorization middleware', () => {
  describe('authorize (permission-based)', () => {
    it('allows a request when the user has the required permission', async () => {
      const middleware = authorize('users.read');
      const request = createMockRequest({
        id: '1',
        email: 'admin@example.com',
        roles: ['ADMIN'],
        permissions: ['users.read', 'users.create'],
      });

      await expect(middleware(request, mockReply)).resolves.toBeUndefined();
    });

    it('rejects a request when the user lacks the required permission', async () => {
      const middleware = authorize('users.delete');
      const request = createMockRequest({
        id: '2',
        email: 'viewer@example.com',
        roles: ['VIEWER'],
        permissions: ['users.read'],
      });

      await expect(middleware(request, mockReply)).rejects.toThrow(AuthorizationError);
    });

    it('requires all permissions when multiple are specified', async () => {
      const middleware = authorize('users.read', 'users.update');
      const request = createMockRequest({
        id: '2',
        email: 'viewer@example.com',
        roles: ['VIEWER'],
        permissions: ['users.read'], // missing users.update
      });

      await expect(middleware(request, mockReply)).rejects.toThrow(AuthorizationError);
    });

    it('rejects when user context is missing', async () => {
      const middleware = authorize('users.read');
      const request = createMockRequest(undefined);

      await expect(middleware(request, mockReply)).rejects.toThrow(AuthorizationError);
    });
  });

  describe('authorizeRole (role-based)', () => {
    it('allows a request when the user has one of the allowed roles', async () => {
      const middleware = authorizeRole('ADMIN', 'SUPER_ADMIN');
      const request = createMockRequest({
        id: '1',
        email: 'admin@example.com',
        roles: ['ADMIN'],
        permissions: [],
      });

      await expect(middleware(request, mockReply)).resolves.toBeUndefined();
    });

    it('rejects a request when the user has no matching role', async () => {
      const middleware = authorizeRole('ADMIN', 'SUPER_ADMIN');
      const request = createMockRequest({
        id: '3',
        email: 'user@example.com',
        roles: ['USER'],
        permissions: [],
      });

      await expect(middleware(request, mockReply)).rejects.toThrow(AuthorizationError);
    });
  });
});
