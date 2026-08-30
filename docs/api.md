# REST API Reference

The Fast REST API is organized under the `/api/v1` prefix.

All requests and responses use JSON. Interactive documentation is available at `/docs` (Swagger UI).

---

## 1. Standard Response Formats

### Success Response

```json
{
  "success": true,
  "data": {
    "id": "b2f6b8b0-8199-4d6b-9c3f-9154ec5a6104",
    "email": "amina.nansubuga@example.com",
    "firstName": "Amina",
    "lastName": "Nansubuga",
    "status": "ACTIVE",
    "roles": ["ADMIN"]
  },
  "message": "Operation completed successfully"
}
```

### Paginated Response

```json
{
  "success": true,
  "data": [ ... ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 125,
    "totalPages": 7
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request contains invalid data",
    "details": [
      { "field": "email", "message": "A valid email address is required" }
    ],
    "requestId": "9c1a3b5a-4e8c-4a3d-9d41-9a74287be120"
  }
}
```

---

## 2. API Endpoints Summary

### Authentication (`/api/v1/auth`)

* `POST /register`: Register a new account
* `POST /login`: Authenticate with email & password
* `POST /refresh`: Refresh access token using refresh token
* `POST /logout`: Invalidate refresh token
* `GET /me`: Get authenticated user profile

### Users (`/api/v1/users`)

* `GET /`: List users (page, limit, search, status, role, sort, order)
* `POST /`: Create new user (requires `users.create`)
* `GET /:id`: Fetch user by UUID (requires `users.read`)
* `PATCH /:id`: Update user profile/status/roles (requires `users.update`)
* `DELETE /:id`: Soft delete user (requires `users.delete`)

### Roles (`/api/v1/roles`)

* `GET /`: List all system roles and permissions (requires `roles.read`)
* `GET /:id`: Get specific role details (requires `roles.read`)
* `PATCH /:id/permissions`: Update permissions assigned to role (requires `roles.update`)

### Audit Logs (`/api/v1/audit`)

* `GET /`: Query audit log entries (requires `audit.read`)

### API Keys (`/api/v1/api-keys`)

* `POST /`: Generate new API key (requires `apikeys.manage`)
* `GET /`: List API keys (requires `apikeys.manage`)
* `DELETE /:id`: Revoke API key (requires `apikeys.manage`)

### Health & Observability

* `GET /api/v1/health`: Overall service health status
* `GET /api/v1/health/live`: Liveness check (200 OK)
* `GET /api/v1/health/ready`: Readiness check (PostgreSQL + Redis)
* `GET /api/v1/health/database`: PostgreSQL check with query latency
* `GET /api/v1/health/redis`: Redis connectivity check
* `GET /metrics`: Prometheus formatted application metrics
