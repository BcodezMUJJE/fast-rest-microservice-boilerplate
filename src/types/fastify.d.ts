import 'fastify';

declare module 'fastify' {
  interface FastifyRequest {
    /** The authenticated user, set by the authenticate middleware. */
    currentUser?: {
      id: string;
      email: string;
      roles: string[];
      permissions: string[];
    };
  }
}
