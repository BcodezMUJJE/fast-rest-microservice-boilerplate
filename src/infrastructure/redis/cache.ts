import { getRedis, isRedisConnected } from '@/infrastructure/redis/client.js';
import { logger } from '@/infrastructure/logger/logger.js';

/**
 * Generic cache-aside utility backed by Redis.
 *
 * If Redis is unavailable, all operations degrade gracefully:
 * - get() returns null (cache miss)
 * - set() and del() become no-ops
 *
 * Values are JSON-serialized before storage.
 */
export const cache = {
  /**
   * Retrieve a cached value by key.
   * Returns null on cache miss or Redis unavailability.
   */
  async get<T>(key: string): Promise<T | null> {
    if (!isRedisConnected()) return null;

    try {
      const raw = await getRedis().get(key);
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch (err) {
      logger.warn({ err, key }, 'Cache get failed, treating as miss');
      return null;
    }
  },

  /**
   * Store a value in the cache with a TTL (in seconds).
   */
  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    if (!isRedisConnected()) return;

    try {
      const serialized = JSON.stringify(value);
      await getRedis().setex(key, ttlSeconds, serialized);
    } catch (err) {
      logger.warn({ err, key }, 'Cache set failed');
    }
  },

  /**
   * Delete a single cached key.
   */
  async del(key: string): Promise<void> {
    if (!isRedisConnected()) return;

    try {
      await getRedis().del(key);
    } catch (err) {
      logger.warn({ err, key }, 'Cache del failed');
    }
  },

  /**
   * Delete all keys matching a glob pattern.
   * Use sparingly; SCAN-based deletion avoids blocking Redis.
   */
  async invalidatePattern(pattern: string): Promise<void> {
    if (!isRedisConnected()) return;

    try {
      const redis = getRedis();
      let cursor = '0';

      do {
        const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
        cursor = nextCursor;

        if (keys.length > 0) {
          await redis.del(...keys);
        }
      } while (cursor !== '0');
    } catch (err) {
      logger.warn({ err, pattern }, 'Cache invalidatePattern failed');
    }
  },
};
