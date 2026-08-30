import type { FastifyInstance } from 'fastify';
import { APP } from '@/config/constants.js';
import { authRoutes } from '@/modules/auth/auth.routes.js';
import { userRoutes } from '@/modules/users/users.routes.js';
import { roleRoutes } from '@/modules/roles/roles.routes.js';
import { healthRoutes } from '@/modules/health/health.routes.js';
import { auditRoutes } from '@/modules/audit/audit.routes.js';
import { apiKeyRoutes } from '@/modules/api-keys/api-keys.routes.js';
import { metricsRoutes } from '@/modules/metrics/metrics.routes.js';

/**
 * Mount all module routes under the versioned API prefix.
 */
export async function registerRoutes(app: FastifyInstance): Promise<void> {
  // Health and metrics live outside the versioned prefix
  await app.register(healthRoutes, { prefix: `${APP.API_PREFIX}/health` });
  await app.register(metricsRoutes);

  // Versioned API routes
  await app.register(authRoutes, { prefix: `${APP.API_PREFIX}/auth` });
  await app.register(userRoutes, { prefix: `${APP.API_PREFIX}/users` });
  await app.register(roleRoutes, { prefix: `${APP.API_PREFIX}/roles` });
  await app.register(auditRoutes, { prefix: `${APP.API_PREFIX}/audit` });
  await app.register(apiKeyRoutes, { prefix: `${APP.API_PREFIX}/api-keys` });
}
