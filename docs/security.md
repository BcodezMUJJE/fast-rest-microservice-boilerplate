# Security Implementation

This boilerplate is designed according to OWASP API Security Top 10 recommendations.

---

## Implemented Security Controls

### 1. Password Security
* **Argon2id** password hashing with tuned memory and time costs.
* Password complexity enforcement (minimum 8 characters, uppercase, lowercase, number, special character).

### 2. Broken Object Level Authorization (BOLA) & RBAC
* Role and Permission checks are verified server-side on every protected endpoint.
* No authorization state is trusted from client parameters.

### 3. Token Security & Session Management
* Short-lived JWT access tokens (15 minutes).
* Single-use refresh tokens stored with revocation timestamps.
* Automatic detection and immediate revocation of all user tokens upon refresh token reuse.

### 4. Rate Limiting & DoS Protection
* Redis-backed sliding window rate limiting.
* Strict limits on authentication endpoints (`10 req/min`) to prevent brute-force attacks.
* Maximum request payload size limit (1 MiB).

### 5. Injection Prevention
* All database queries use parameterized SQL via Prisma ORM.
* Strict input validation with Zod schemas.

### 6. Information Leakage & Redaction
* Structured logging via Pino with automated redaction for passwords, tokens, auth headers, and secrets.
* Generic error responses in production without internal stack traces.

### 7. Security Headers & CORS
* Security headers provided via `@fastify/helmet` (MIME sniffing, Frame protection, Referrer policy).
* Configurable CORS origin via `.env` (rejects wildcard `*` by default).
