# Redis Caching & Rate Limiting

Redis provides low-latency caching and distributed rate-limiting.

---

## 1. Cache-Aside Pattern

For read-heavy endpoints like `GET /api/v1/users/:id`, the service checks Redis first.

```
Incoming Request
      │
      ▼
Check Redis Cache (user:<id>)
      │
  ┌───┴───────────────────────┐
  ▼ (Hit)                     ▼ (Miss / Redis Down)
Return Cached JSON       Query PostgreSQL
                              │
                         Set Redis Cache (TTL: 300s)
                              │
                         Return Result
```

### Invalidation

When a user record is updated (`PATCH /api/v1/users/:id`) or deleted (`DELETE /api/v1/users/:id`), the corresponding cache key `user:<id>` is deleted immediately.

---

## 2. Graceful Degradation

If Redis connection drops, the cache utility catches errors and returns `null` (cache miss), falling back directly to PostgreSQL queries without crashing the API.

---

## 3. Rate Limiting

Rate limiting is configured per endpoint category:

* **Authentication (`/api/v1/auth/*`)**: 10 requests per minute per IP
* **General API (`/api/v1/*`)**: 100 requests per minute per IP

When limits are exceeded, the server returns HTTP `429 Too Many Requests`.
