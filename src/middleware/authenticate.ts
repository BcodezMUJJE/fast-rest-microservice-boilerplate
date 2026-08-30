import type { FastifyReply, FastifyRequest } from 'fastify';
import { AuthenticationError } from '@/errors/app-error.js';
import { verifyAccessToken } from '@/utils/tokens.js';

/**
 * Authentication middleware.
 *
 * Extracts the Bearer token from the Authorization header, verifies it,
 * and attaches the decoded user context to `request.currentUser`.
 *
 * Usage in a route:
 *   { preHandler: [authenticate] }
 */
export async function authenticate(
  request: FastifyRequest,
  _reply: FastifyReply,
): Promise<void> {
  const authHeader = request.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    throw new AuthenticationError('Missing or malformed Authorization header');
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyAccessToken(token);

    request.currentUser = {
      id: payload.sub,
      email: payload.email,
      roles: payload.roles,
      permissions: payload.permissions,
    };
  } catch {
    throw new AuthenticationError('Invalid or expired access token');
  }
}
