/** Pagination defaults and limits */
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

/** Cache TTL values in seconds */
export const CACHE_TTL = {
  USER: 300, // 5 minutes
  ROLES: 600, // 10 minutes
  PERMISSIONS: 600,
  SHORT: 60, // 1 minute
  MEDIUM: 300,
  LONG: 3600, // 1 hour
} as const;

/** Redis key prefixes for organized key namespace */
export const REDIS_KEYS = {
  USER: 'user',
  ROLES: 'roles',
  PERMISSIONS: 'permissions',
  RATE_LIMIT: 'ratelimit',
  SESSION: 'session',
} as const;

/** Rate limit presets for different endpoint categories */
export const RATE_LIMITS = {
  AUTH: { max: 10, windowMs: 60_000 }, // 10 requests per minute
  API: { max: 100, windowMs: 60_000 }, // 100 requests per minute
  HEAVY: { max: 5, windowMs: 60_000 }, // 5 requests per minute
} as const;

/** Allowed sort fields per resource (whitelist approach) */
export const SORT_FIELDS = {
  USERS: ['createdAt', 'email', 'firstName', 'lastName', 'status'] as const,
} as const;

/** Application metadata */
export const APP = {
  NAME: 'Fast REST Microservice Boilerplate',
  VERSION: '0.1.0',
  API_PREFIX: '/api/v1',
} as const;
