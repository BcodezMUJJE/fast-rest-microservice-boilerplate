# Testing Guide

The project uses [Vitest](https://vitest.dev/) for unit, integration, and end-to-end testing.

---

## 1. Running Tests

```bash
# Run all unit tests
npm test

# Run tests in watch mode during development
npm run test:watch

# Run tests with code coverage report
npm run test:coverage
```

---

## 2. Test Architecture

* **`tests/unit/`**: Fast, isolated tests for utilities, tokens, Argon2id hashing, error mapping, and Zod schemas with mocked external boundaries.
* **`tests/integration/`**: Module-level workflow tests verifying multi-step service interactions.
* **`tests/e2e/`**: Full Fastify server injection tests using `app.inject()` to verify real HTTP routing, middleware validation, rate limiting, and response payloads.
* **`tests/helpers/`**: Common test utilities, mock generators, and runtime environment setups.

---

## 3. Humanized Test Guidelines

Tests are named to reflect explicit business and security requirements:

```typescript
it('rejects_login_requests_with_the_wrong_password', async () => { ... });
it('refreshing_a_valid_session_creates_a_new_access_token', async () => { ... });
it('logging_out_prevents_the_refresh_token_from_being_used_again', async () => { ... });
it('an_admin_can_manage_users_but_a_regular_user_cannot', async () => { ... });
```
