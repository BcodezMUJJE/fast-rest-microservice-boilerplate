import { describe, it, expect } from 'vitest';
import { registerSchema, loginSchema } from '@/modules/auth/auth.schema.js';
import { createUserSchema, updateUserSchema, listUsersQuery } from '@/modules/users/users.schema.js';

describe('Auth validation schemas', () => {
  describe('Register schema', () => {
    it('accepts a valid registration with a strong password', () => {
      const result = registerSchema.safeParse({
        email: 'ada.okafor@example.com',
        password: 'Str0ng!Pass',
        firstName: 'Ada',
        lastName: 'Okafor',
      });

      expect(result.success).toBe(true);
    });

    it('rejects a password without an uppercase letter', () => {
      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: 'weak!pass1',
        firstName: 'Test',
        lastName: 'User',
      });

      expect(result.success).toBe(false);
    });

    it('rejects a password without a special character', () => {
      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: 'NoSpecial1A',
        firstName: 'Test',
        lastName: 'User',
      });

      expect(result.success).toBe(false);
    });

    it('rejects a password shorter than 8 characters', () => {
      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: 'Ab1!',
        firstName: 'Test',
        lastName: 'User',
      });

      expect(result.success).toBe(false);
    });

    it('rejects an invalid email format', () => {
      const result = registerSchema.safeParse({
        email: 'not-an-email',
        password: 'Valid!Pass1',
        firstName: 'Test',
        lastName: 'User',
      });

      expect(result.success).toBe(false);
    });

    it('rejects an empty first name', () => {
      const result = registerSchema.safeParse({
        email: 'test@example.com',
        password: 'Valid!Pass1',
        firstName: '',
        lastName: 'User',
      });

      expect(result.success).toBe(false);
    });
  });

  describe('Login schema', () => {
    it('accepts valid login credentials', () => {
      const result = loginSchema.safeParse({
        email: 'carlos.medina@example.com',
        password: 'anypassword',
      });

      expect(result.success).toBe(true);
    });

    it('rejects a missing password', () => {
      const result = loginSchema.safeParse({
        email: 'carlos.medina@example.com',
      });

      expect(result.success).toBe(false);
    });
  });
});

describe('User validation schemas', () => {
  describe('Create user schema', () => {
    it('accepts valid user creation data', () => {
      const result = createUserSchema.safeParse({
        email: 'new.user@example.com',
        password: 'Str0ng!Pass',
        firstName: 'New',
        lastName: 'User',
      });

      expect(result.success).toBe(true);
    });

    it('accepts optional role names', () => {
      const result = createUserSchema.safeParse({
        email: 'admin@example.com',
        password: 'Adm1n!Pass',
        firstName: 'Admin',
        lastName: 'User',
        roleNames: ['ADMIN'],
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.roleNames).toEqual(['ADMIN']);
      }
    });
  });

  describe('Update user schema', () => {
    it('accepts a partial update with only a first name', () => {
      const result = updateUserSchema.safeParse({
        firstName: 'UpdatedName',
      });

      expect(result.success).toBe(true);
    });

    it('accepts a status change', () => {
      const result = updateUserSchema.safeParse({
        status: 'SUSPENDED',
      });

      expect(result.success).toBe(true);
    });

    it('rejects an invalid status value', () => {
      const result = updateUserSchema.safeParse({
        status: 'BANNED',
      });

      expect(result.success).toBe(false);
    });
  });

  describe('List users query schema', () => {
    it('applies default values when no parameters are provided', () => {
      const result = listUsersQuery.safeParse({});

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(20);
        expect(result.data.sort).toBe('createdAt');
        expect(result.data.order).toBe('desc');
      }
    });

    it('rejects a limit exceeding the maximum', () => {
      const result = listUsersQuery.safeParse({ limit: 500 });

      expect(result.success).toBe(false);
    });

    it('rejects a sort field not in the whitelist', () => {
      const result = listUsersQuery.safeParse({ sort: 'passwordHash' });

      expect(result.success).toBe(false);
    });
  });
});
