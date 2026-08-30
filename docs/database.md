# Database & Prisma ORM

The application uses PostgreSQL as its primary ACID transactional store, accessed via the Prisma ORM.

---

## 1. Relational Schema Overview

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│      User       │       │    UserRole     │       │      Role       │
├─────────────────┤       ├─────────────────┤       ├─────────────────┤
│ id (UUID, PK)   │◄─────►│ userId (FK)     │◄─────►│ id (UUID, PK)   │
│ email (Unique)  │       │ roleId (FK)     │       │ name (Unique)   │
│ passwordHash    │       │ assignedAt      │       │ description     │
│ firstName       │       └─────────────────┘       └────────┬────────┘
│ lastName        │                                          │
│ status          │       ┌─────────────────┐                ▼
│ createdAt       │       │   Permission    │       ┌─────────────────┐
│ updatedAt       │       ├─────────────────┤       │ RolePermission  │
│ deletedAt       │       │ id (UUID, PK)   │       ├─────────────────┤
└────────┬────────┘       │ name (Unique)   │◄─────►│ roleId (FK)     │
         │                │ description     │       │ permissionId(FK)│
         │                └─────────────────┘       └─────────────────┘
         ├──────────────────────────────┐
         ▼                              ▼
┌─────────────────┐            ┌─────────────────┐
│  RefreshToken   │            │    AuditLog     │
├─────────────────┤            ├─────────────────┤
│ id (UUID, PK)   │            │ id (UUID, PK)   │
│ token (Unique)  │            │ actorId (FK)    │
│ userId (FK)     │            │ action          │
│ expiresAt       │            │ resource        │
│ revokedAt       │            │ resourceId      │
│ ipAddress       │            │ metadata (JSON) │
│ userAgent       │            │ createdAt       │
└─────────────────┘            └─────────────────┘
```

---

## 2. Key Indexes & Performance Optimization

* `users(email)`: Unique B-tree index for O(1) login lookup.
* `users(status)` & `users(createdAt)`: Fast filtering and chronological sorting.
* `refresh_tokens(token)`: Fast session verification.
* `refresh_tokens(userId)` & `refresh_tokens(expiresAt)`: Efficient user revocation and cleanup.
* `audit_logs(action)` & `audit_logs(createdAt)`: Fast security audits over time.
* `api_keys(key_hash)`: SHA-256 hash lookup for fast API key validation.

---

## 3. Database Commands

```bash
# Generate Prisma Client
npm run db:generate

# Run development migrations
npm run db:migrate

# Apply migrations in production
npm run db:migrate:prod

# Seed synthetic test data
npm run db:seed

# Launch visual Prisma Studio UI
npm run db:studio
```
