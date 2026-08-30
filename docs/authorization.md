# Role-Based Access Control (RBAC)

The boilerplate implements granular server-side authorization separating Roles and Permissions.

---

## 1. Roles & Permissions Model

```
┌──────────┐         ┌──────────────────┐         ┌──────────────┐
│   User   │◄───────►│     UserRole     │◄───────►│     Role     │
└──────────┘         └──────────────────┘         └──────┬───────┘
                                                         │
                                                         ▼
                                                  ┌──────────────┐
                                                  │RolePermission│
                                                  └──────┬───────┘
                                                         │
                                                         ▼
                                                  ┌──────────────┐
                                                  │  Permission  │
                                                  └──────────────┘
```

---

## 2. Standard Roles

* **`SUPER_ADMIN`**: Unrestricted system-wide capabilities across all resources.
* **`ADMIN`**: User account management, auditing, and API key provisioning.
* **`USER`**: Standard active account with self-profile and read access.
* **`VIEWER`**: Read-only listing access.

---

## 3. Standard Permissions

* `users.read`: View user profiles and lists
* `users.create`: Provision new user records
* `users.update`: Update profiles, status, or role bindings
* `users.delete`: Soft-delete user accounts
* `roles.read`: View role configurations and permissions
* `roles.update`: Modify permissions assigned to roles
* `audit.read`: Inspect audit logs
* `apikeys.manage`: Generate and revoke API keys

---

## 4. Route Usage

In route definitions, protect endpoints using the `authenticate` and `authorize` middlewares:

```typescript
import { authenticate } from '@/middleware/authenticate.js';
import { authorize, authorizeRole } from '@/middleware/authorize.js';

// Require a specific permission:
app.get('/users', {
  preHandler: [authenticate, authorize('users.read')],
  handler: listUsersHandler,
});

// Require multiple permissions:
app.patch('/users/:id', {
  preHandler: [authenticate, authorize('users.read', 'users.update')],
  handler: updateUserHandler,
});

// Require a specific role:
app.post('/system/reset', {
  preHandler: [authenticate, authorizeRole('SUPER_ADMIN')],
  handler: systemResetHandler,
});
```
