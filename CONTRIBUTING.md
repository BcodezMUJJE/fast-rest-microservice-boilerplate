# Contributing to Fast REST Microservice Boilerplate

Thanks for your interest in contributing. This document covers the essentials.

## Getting Started

1. Fork the repository
2. Clone your fork
3. Install dependencies: `npm install`
4. Copy `.env.example` to `.env` and fill in values
5. Start infrastructure: `docker compose up -d postgres redis` (or use local instances)
6. Run migrations: `npm run db:migrate`
7. Seed the database: `npm run db:seed`
8. Start development: `npm run dev`

## Development Workflow

1. Create a feature branch from `main`
2. Make your changes
3. Run the checks: `npm run lint && npm run typecheck && npm test`
4. Commit with a descriptive message
5. Push and open a pull request

## Code Style

- TypeScript strict mode is enforced
- ESLint and Prettier are configured. Run `npm run lint:fix` and `npm run format` before committing
- Follow the existing module pattern: `routes → controller → service → database`
- Use Zod for all request validation
- Add OpenAPI schema annotations to new routes

## Testing

- Unit tests go in `tests/unit/`
- Integration tests go in `tests/integration/`
- E2E tests go in `tests/e2e/`
- Use descriptive test names that read like requirements
- Use realistic synthetic data in tests

## Adding a New Module

1. Create a directory under `src/modules/<name>/`
2. Add the standard files: `<name>.routes.ts`, `<name>.controller.ts`, `<name>.service.ts`, `<name>.schema.ts`
3. Register the routes in `src/app/routes.ts`
4. Add tests
5. Add OpenAPI documentation

## Security

If you discover a security vulnerability, please follow the process in [SECURITY.md](SECURITY.md) instead of opening a public issue.

## Pull Request Guidelines

- Fill out the PR template completely
- Ensure all checks pass
- Keep PRs focused on a single concern
- Update documentation if your change affects the public API
