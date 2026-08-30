import { describe, it, expect, vi } from 'vitest';
import { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken, parseDuration } from '@/utils/tokens.js';

// Mock the env module so we can control secrets in tests
vi.mock('@/config/env.js', () => ({
  env: {
    JWT_ACCESS_SECRET: 'test-access-secret-minimum-16-chars',
    JWT_REFRESH_SECRET: 'test-refresh-secret-minimum-16-chars',
    JWT_ACCESS_EXPIRES_IN: '15m',
    JWT_REFRESH_EXPIRES_IN: '7d',
  },
}));

describe('JWT token utilities', () => {
  const samplePayload = {
    sub: '550e8400-e29b-41d4-a716-446655440000',
    email: 'amina@example.com',
    roles: ['USER'],
    permissions: ['users.read'],
  };

  describe('Access tokens', () => {
    it('signs and verifies a valid access token', () => {
      const token = signAccessToken(samplePayload);
      const decoded = verifyAccessToken(token);

      expect(decoded.sub).toBe(samplePayload.sub);
      expect(decoded.email).toBe(samplePayload.email);
      expect(decoded.roles).toEqual(samplePayload.roles);
      expect(decoded.type).toBe('access');
    });

    it('rejects a token signed with the wrong secret', () => {
      // Directly create a bad token
      expect(() => verifyAccessToken('eyJhbGciOiJIUzI1NiJ9.eyJ0eXBlIjoiYWNjZXNzIn0.invalid')).toThrow();
    });

    it('rejects a refresh token used as an access token', () => {
      const refreshToken = signRefreshToken({
        sub: samplePayload.sub,
        tokenId: 'token-id-123',
      });

      expect(() => verifyAccessToken(refreshToken)).toThrow();
    });
  });

  describe('Refresh tokens', () => {
    it('signs and verifies a valid refresh token', () => {
      const tokenId = '660e8400-e29b-41d4-a716-446655440001';
      const token = signRefreshToken({ sub: samplePayload.sub, tokenId });
      const decoded = verifyRefreshToken(token);

      expect(decoded.sub).toBe(samplePayload.sub);
      expect(decoded.tokenId).toBe(tokenId);
      expect(decoded.type).toBe('refresh');
    });

    it('rejects an access token used as a refresh token', () => {
      const accessToken = signAccessToken(samplePayload);

      expect(() => verifyRefreshToken(accessToken)).toThrow();
    });
  });

  describe('parseDuration', () => {
    it('parses minutes correctly', () => {
      expect(parseDuration('15m')).toBe(15 * 60 * 1000);
    });

    it('parses hours correctly', () => {
      expect(parseDuration('2h')).toBe(2 * 60 * 60 * 1000);
    });

    it('parses days correctly', () => {
      expect(parseDuration('7d')).toBe(7 * 24 * 60 * 60 * 1000);
    });

    it('parses seconds correctly', () => {
      expect(parseDuration('30s')).toBe(30 * 1000);
    });

    it('throws for an invalid format', () => {
      expect(() => parseDuration('invalid')).toThrow('Invalid duration format');
    });
  });
});
