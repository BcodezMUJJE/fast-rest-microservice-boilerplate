import Redis from 'ioredis';
import { env } from '@/config/env.js';
import { logger } from '@/infrastructure/logger/logger.js';

type RedisClient = InstanceType<typeof Redis.default>;

let redis: RedisClient | null = null;
let isConnected = false;

/**
 * Creates and returns the singleton Redis client.
 *
 * The client includes automatic reconnection with exponential backoff.
 * If Redis is unavailable, cache operations degrade gracefully (return null / no-op).
 */
export function getRedis(): RedisClient {
  if (!redis) {
    const RedisConstructor = Redis.default;
    redis = new RedisConstructor(env.REDIS_URL, {
      maxRetriesPerRequest: 3,
      retryStrategy(times: number) {
        if (times > 10) {
          logger.error('Redis: max reconnection attempts reached');
          return null; // stop retrying
        }
        const delay = Math.min(times * 200, 5000);
        logger.warn(`Redis: reconnecting in ${delay}ms (attempt ${times})`);
        return delay;
      },
      lazyConnect: false,
    });

    redis.on('connect', () => {
      isConnected = true;
      logger.info('Redis connected');
    });

    redis.on('ready', () => {
      isConnected = true;
    });

    redis.on('error', (err: Error) => {
      isConnected = false;
      logger.error({ err }, 'Redis connection error');
    });

    redis.on('close', () => {
      isConnected = false;
      logger.warn('Redis connection closed');
    });
  }

  return redis;
}

/** Returns true if Redis is currently connected and accepting commands. */
export function isRedisConnected(): boolean {
  return isConnected;
}

/** Gracefully disconnect Redis. Call during application shutdown. */
export async function disconnectRedis(): Promise<void> {
  if (redis) {
    await redis.quit();
    redis = null;
    isConnected = false;
    logger.info('Redis disconnected');
  }
}
