import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword } from '@/utils/password.js';

describe('Password hashing with Argon2id', () => {
  it('hashes a password into a string that does not contain the original', async () => {
    const plain = 'S3cure!Pass99';
    const hashed = await hashPassword(plain);

    expect(hashed).toBeDefined();
    expect(hashed).not.toBe(plain);
    expect(hashed).not.toContain(plain);
    expect(hashed.startsWith('$argon2')).toBe(true);
  });

  it('produces different hashes for the same password (unique salts)', async () => {
    const plain = 'S3cure!Pass99';
    const hash1 = await hashPassword(plain);
    const hash2 = await hashPassword(plain);

    expect(hash1).not.toBe(hash2);
  });

  it('verifies a correct password against its hash', async () => {
    const plain = 'MyP@ssw0rd!';
    const hashed = await hashPassword(plain);
    const result = await verifyPassword(plain, hashed);

    expect(result).toBe(true);
  });

  it('rejects an incorrect password', async () => {
    const hashed = await hashPassword('CorrectHorse!1');
    const result = await verifyPassword('WrongHorse!1', hashed);

    expect(result).toBe(false);
  });

  it('returns false for a malformed hash instead of throwing', async () => {
    const result = await verifyPassword('anything', 'not-a-valid-hash');

    expect(result).toBe(false);
  });
});
