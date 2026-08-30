# Authentication & Session Strategy

The boilerplate implements a secure, stateless JWT authentication system combined with revocable refresh tokens in PostgreSQL.

---

## 1. Token Strategy Overview

```
Client                             Server                           Database
  │                                   │                                │
  ├──── POST /api/v1/auth/login ─────►│                                │
  │    (email, password)              ├──── Verify Argon2id Hash ─────►│
  │                                   ├──── Create RefreshToken Row ──►│
  │◄─── 200 OK ───────────────────────┤                                │
  │    { accessToken, refreshToken }  │                                │
  │                                   │                                │
  ├──── GET /api/v1/users/me ────────►│ (Verify JWT Access Token)      │
  │    Authorization: Bearer <access> │                                │
  │◄─── 200 OK (User Profile) ────────┤                                │
  │                                   │                                │
  │   [ 15 minutes pass - Access Token expires ]                       │
  │                                   │                                │
  ├──── POST /api/v1/auth/refresh ───►│                                │
  │    { refreshToken }               ├──── Validate Token Signature   │
  │                                   ├──── Check Revocation Status ──►│
  │                                   ├──── Revoke Old RefreshToken ──►│
  │                                   ├──── Issue New Token Pair ─────►│
  │◄─── 200 OK ───────────────────────┤                                │
  │    { accessToken, refreshToken }  │                                │
```

---

## 2. Access Tokens

* **Format**: Standard JWT signed with HMAC-SHA256 (`JWT_ACCESS_SECRET`)
* **Lifespan**: Short-lived (default: `15m`)
* **Payload**:
  ```json
  {
    "sub": "b2f6b8b0-8199-4d6b-9c3f-9154ec5a6104",
    "email": "amina.nansubuga@example.com",
    "roles": ["ADMIN"],
    "permissions": ["users.read", "users.create", "users.update", "users.delete", "audit.read"],
    "type": "access",
    "iss": "fast-rest",
    "iat": 1756570000,
    "exp": 1756570900
  }
  ```

---

## 3. Refresh Tokens & Rotation

* **Format**: Signed JWT linked to a database row ID (`RefreshToken` model)
* **Lifespan**: Longer-lived (default: `7d`)
* **Rotation**: Every time `/api/v1/auth/refresh` is called, the old refresh token is marked `revokedAt = NOW()` and a completely new pair is returned.
* **Reuse Detection**: If a revoked refresh token is presented, all refresh tokens for that user account are immediately revoked to protect against token replay attacks.

---

## 4. Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Register new user account | No |
| `POST` | `/api/v1/auth/login` | Authenticate with credentials | No |
| `POST` | `/api/v1/auth/refresh` | Rotate tokens for a session | No |
| `POST` | `/api/v1/auth/logout` | Revoke a session's refresh token | Yes (Bearer) |
| `GET` | `/api/v1/auth/me` | Fetch active user profile with permissions | Yes (Bearer) |
