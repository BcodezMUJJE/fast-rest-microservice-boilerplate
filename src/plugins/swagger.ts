import type { FastifyInstance } from 'fastify';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { APP } from '@/config/constants.js';

/**
 * Registers OpenAPI documentation with Swagger UI and ReDoc.
 */
export async function registerSwagger(app: FastifyInstance): Promise<void> {
  await app.register(fastifySwagger, {
    openapi: {
      openapi: '3.1.0',
      info: {
        title: APP.NAME,
        version: APP.VERSION,
        description:
          'A production-ready TypeScript foundation for secure, scalable REST APIs and microservices.',
        license: {
          name: 'MIT',
          url: 'https://opensource.org/licenses/MIT',
        },
      },
      servers: [
        {
          url: `http://localhost:4000`,
          description: 'Local development',
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            description: 'JWT access token obtained from /api/v1/auth/login',
          },
        },
      },
      tags: [
        { name: 'Auth', description: 'Authentication and session management' },
        { name: 'Users', description: 'User account management' },
        { name: 'Roles', description: 'Role and permission management' },
        { name: 'Health', description: 'Service health checks' },
        { name: 'Audit', description: 'Audit log access' },
        { name: 'API Keys', description: 'Service-to-service API key management' },
        { name: 'Metrics', description: 'Application metrics' },
      ],
    },
  });

  await app.register(fastifySwaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
      displayRequestDuration: true,
    },
  });
}
