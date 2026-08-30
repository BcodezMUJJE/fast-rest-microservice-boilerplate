import type { FastifyReply, FastifyRequest } from 'fastify';
import { AuthorizationError } from '@/errors/app-error.js';

/**
 * Permission-based authorization.
 *
 * Checks that the authenticated user has ALL of the specified permissions.
 * Must be used after the `authenticate` middleware.
 *
 * Usage:
 *   { preHandler: [authenticate, authorize('users.read')] }
 *   { preHandler: [authenticate, authorize('users.read', 'users.update')] }
 */
export function authorize(...requiredPermissions: string[]) {
  return async (request: FastifyRequest, _reply: FastifyReply): Promise<void> => {
    const user = request.currentUser;

    if (!user) {
      throw new AuthorizationError('User context is missing');
    }

    const hasAll = requiredPermissions.every((perm) => user.permissions.includes(perm));

    if (!hasAll) {
      throw new AuthorizationError(
        `Missing required permission(s): ${requiredPermissions.join(', ')}`,
      );
    }
  };
}

/**
 * Role-based authorization shorthand.
 *
 * Checks that the authenticated user has at least one of the specified roles.
 *
 * Usage:
 *   { preHandler: [authenticate, authorizeRole('ADMIN', 'SUPER_ADMIN')] }
 */
export function authorizeRole(...allowedRoles: string[]) {
  return async (request: FastifyRequest, _reply: FastifyReply): Promise<void> => {
    const user = request.currentUser;

    if (!user) {
      throw new AuthorizationError('User context is missing');
    }

    const hasRole = user.roles.some((role) => allowedRoles.includes(role));

    if (!hasRole) {
      throw new AuthorizationError('Insufficient role privileges');
    }
  };
}
