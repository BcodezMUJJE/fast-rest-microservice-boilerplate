import client from 'prom-client';

/** Prometheus metrics registry using the global default. */
const register = client.register;

// Collect default Node.js metrics (event loop, memory, GC, etc.)
client.collectDefaultMetrics({ register });

// ── HTTP request metrics ────────────────────────────────

export const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'] as const,
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
});

export const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'] as const,
});

export const httpActiveRequests = new client.Gauge({
  name: 'http_active_requests',
  help: 'Number of currently active HTTP requests',
});

// ── Database metrics ────────────────────────────────────

export const dbQueryDuration = new client.Histogram({
  name: 'db_query_duration_seconds',
  help: 'Duration of database queries in seconds',
  labelNames: ['operation'] as const,
  buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1],
});

// ── Cache metrics ───────────────────────────────────────

export const cacheHitsTotal = new client.Counter({
  name: 'cache_hits_total',
  help: 'Total number of cache hits',
  labelNames: ['key_prefix'] as const,
});

export const cacheMissesTotal = new client.Counter({
  name: 'cache_misses_total',
  help: 'Total number of cache misses',
  labelNames: ['key_prefix'] as const,
});

// ── Error metrics ───────────────────────────────────────

export const errorsTotal = new client.Counter({
  name: 'errors_total',
  help: 'Total number of application errors',
  labelNames: ['type'] as const,
});

/** Returns all collected metrics in Prometheus text format. */
export async function getMetrics(): Promise<string> {
  return register.metrics();
}

export { register };
