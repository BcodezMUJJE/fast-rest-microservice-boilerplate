import { describe, it, expect } from 'vitest';
import { AppError, ValidationError, AuthenticationError, AuthorizationError, NotFoundError, ConflictError, RateLimitError, DatabaseError, ExternalServiceError } from '@/errors/app-error.js';

describe('Application error hierarchy', () => {
  it('ValidationError maps to 422 with VALIDATION_ERROR code', () => {
    const err = new ValidationError('Email is invalid', { field: 'email' });

    expect(err.statusCode).toBe(422);
    expect(err.code).toBe('VALIDATION_ERROR');
    expect(err.message).toBe('Email is invalid');
    expect(err.details).toEqual({ field: 'email' });
    expect(err.isOperational).toBe(true);
    expect(err).toBeInstanceOf(AppError);
  });

  it('AuthenticationError maps to 401', () => {
    const err = new AuthenticationError();

    expect(err.statusCode).toBe(401);
    expect(err.code).toBe('AUTHENTICATION_ERROR');
    expect(err.isOperational).toBe(true);
  });

  it('AuthorizationError maps to 403', () => {
    const err = new AuthorizationError('Cannot access admin panel');

    expect(err.statusCode).toBe(403);
    expect(err.code).toBe('AUTHORIZATION_ERROR');
  });

  it('NotFoundError maps to 404 and includes the resource name', () => {
    const err = new NotFoundError('User', '123');

    expect(err.statusCode).toBe(404);
    expect(err.code).toBe('NOT_FOUND');
    expect(err.message).toContain('User');
    expect(err.message).toContain('123');
  });

  it('NotFoundError works without an identifier', () => {
    const err = new NotFoundError('Role');

    expect(err.message).toBe('Role not found');
  });

  it('ConflictError maps to 409', () => {
    const err = new ConflictError('Email already in use');

    expect(err.statusCode).toBe(409);
    expect(err.code).toBe('CONFLICT');
  });

  it('RateLimitError maps to 429', () => {
    const err = new RateLimitError();

    expect(err.statusCode).toBe(429);
    expect(err.code).toBe('RATE_LIMIT_EXCEEDED');
  });

  it('DatabaseError maps to 500 and is non-operational', () => {
    const err = new DatabaseError('Connection pool exhausted');

    expect(err.statusCode).toBe(500);
    expect(err.isOperational).toBe(false);
  });

  it('ExternalServiceError maps to 502 and includes the service name', () => {
    const err = new ExternalServiceError('PaymentGateway', 'Timeout');

    expect(err.statusCode).toBe(502);
    expect(err.code).toBe('EXTERNAL_SERVICE_ERROR');
    expect(err.message).toContain('PaymentGateway');
    expect(err.isOperational).toBe(false);
  });

  it('all errors preserve a proper stack trace', () => {
    const err = new ValidationError('test');
    expect(err.stack).toBeDefined();
    expect(err.stack).toContain('ValidationError');
  });
});
