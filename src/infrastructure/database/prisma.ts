import { PrismaClient } from '@prisma/client';
import { logger } from '@/infrastructure/logger/logger.js';

let prisma: PrismaClient;

function createPrismaClient(): PrismaClient {
  const client = new PrismaClient({
    log: [
      { level: 'query', emit: 'event' },
      { level: 'error', emit: 'event' },
      { level: 'warn', emit: 'event' },
    ],
  });

  client.$on('query', (e) => {
    logger.debug({ duration: e.duration, query: e.query }, 'Prisma query');
  });

  client.$on('error', (e) => {
    logger.error({ target: e.target }, `Prisma error: ${e.message}`);
  });

  client.$on('warn', (e) => {
    logger.warn({ target: e.target }, `Prisma warning: ${e.message}`);
  });

  return client;
}

/**
 * Returns the singleton Prisma client instance.
 * Creates one on first access to avoid instantiation during import.
 */
export function getPrisma(): PrismaClient {
  if (!prisma) {
    prisma = createPrismaClient();
  }
  return prisma;
}

/** Connect to the database. Call once at application startup. */
export async function connectDatabase(): Promise<boolean> {
  try {
    const client = getPrisma();
    await client.$connect();
    logger.info('Database connected');
    return true;
  } catch (err) {
    logger.warn({ err }, 'Initial database connection failed. Server will continue in standby/documentation mode.');
    return false;
  }
}

/** Disconnect from the database. Call during graceful shutdown. */
export async function disconnectDatabase(): Promise<void> {
  if (prisma) {
    await prisma.$disconnect();
    logger.info('Database disconnected');
  }
}
