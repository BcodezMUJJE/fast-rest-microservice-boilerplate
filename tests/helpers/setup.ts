// Set test environment variables before anything else loads
process.env.NODE_ENV = 'test';
process.env.PORT = '4000';
process.env.HOST = '127.0.0.1';
process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/fastrest_test?schema=public';
process.env.REDIS_URL = 'redis://localhost:6379';
process.env.JWT_ACCESS_SECRET = 'test-jwt-access-secret-minimum-16-characters';
process.env.JWT_REFRESH_SECRET = 'test-jwt-refresh-secret-minimum-16-characters';
process.env.JWT_ACCESS_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';
process.env.CORS_ORIGIN = 'http://localhost:3000';
process.env.LOG_LEVEL = 'fatal';
process.env.RATE_LIMIT_MAX = '100';
process.env.RATE_LIMIT_WINDOW_MS = '60000';
