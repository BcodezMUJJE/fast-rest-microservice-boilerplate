import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock Redis client so cache tests run without a real Redis instance
const mockRedis = {
  get: vi.fn(),
  setex: vi.fn(),
  del: vi.fn(),
  scan: vi.fn(),
};

vi.mock('@/infrastructure/redis/client.js', () => ({
  getRedis: () => mockRedis,
  isRedisConnected: () => true,
}));

// Import after mocking
const { cache } = await import('@/infrastructure/redis/cache.js');

describe('Redis cache utility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns the cached value on a hit', async () => {
    const user = { id: '1', name: 'Amina Nansubuga' };
    mockRedis.get.mockResolvedValue(JSON.stringify(user));

    const result = await cache.get('user:1');

    expect(result).toEqual(user);
    expect(mockRedis.get).toHaveBeenCalledWith('user:1');
  });

  it('returns null on a cache miss', async () => {
    mockRedis.get.mockResolvedValue(null);

    const result = await cache.get('user:999');

    expect(result).toBeNull();
  });

  it('stores a value with the correct TTL', async () => {
    const data = { id: '1', email: 'kwame@example.com' };
    mockRedis.setex.mockResolvedValue('OK');

    await cache.set('user:1', data, 300);

    expect(mockRedis.setex).toHaveBeenCalledWith('user:1', 300, JSON.stringify(data));
  });

  it('deletes a cached key', async () => {
    mockRedis.del.mockResolvedValue(1);

    await cache.del('user:1');

    expect(mockRedis.del).toHaveBeenCalledWith('user:1');
  });

  it('invalidates keys matching a glob pattern', async () => {
    // First scan returns some keys, second returns cursor 0 (done)
    mockRedis.scan
      .mockResolvedValueOnce(['0', ['user:1', 'user:2']])

    mockRedis.del.mockResolvedValue(2);

    await cache.invalidatePattern('user:*');

    expect(mockRedis.scan).toHaveBeenCalledWith('0', 'MATCH', 'user:*', 'COUNT', 100);
    expect(mockRedis.del).toHaveBeenCalledWith('user:1', 'user:2');
  });

  it('handles get errors gracefully by returning null', async () => {
    mockRedis.get.mockRejectedValue(new Error('Connection refused'));

    const result = await cache.get('user:1');

    expect(result).toBeNull();
  });
});
