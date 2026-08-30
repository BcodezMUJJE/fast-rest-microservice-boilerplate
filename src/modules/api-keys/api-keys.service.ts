import { createHash, randomBytes } from 'node:crypto';
import { getPrisma } from '@/infrastructure/database/prisma.js';
import { NotFoundError } from '@/errors/app-error.js';
import type { CreateApiKeyBody } from './api-keys.schema.js';

const prisma = getPrisma();

/** Generate a random API key with a recognizable prefix. */
function generateApiKey(): { key: string; prefix: string; hash: string } {
  const raw = randomBytes(32).toString('hex');
  const key = `frm_${raw}`; // "fast-rest-micro" prefix
  const prefix = key.slice(0, 12); // frm_XXXXXXXX for display
  const hash = createHash('sha256').update(key).digest('hex');
  return { key, prefix, hash };
}

/**
 * Create a new API key. The plaintext key is returned only once in this response.
 */
export async function createApiKey(input: CreateApiKeyBody, userId: string) {
  const { key, prefix, hash } = generateApiKey();

  const expiresAt = input.expiresInDays
    ? new Date(Date.now() + input.expiresInDays * 24 * 60 * 60 * 1000)
    : null;

  const record = await prisma.$transaction(async (tx) => {
    const created = await tx.apiKey.create({
      data: {
        name: input.name,
        keyHash: hash,
        keyPrefix: prefix,
        userId,
        permissions: input.permissions ?? [],
        expiresAt,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: 'API_KEY_CREATED',
        resource: 'ApiKey',
        resourceId: created.id,
        metadata: { name: input.name, prefix },
      },
    });

    return created;
  });

  return {
    id: record.id,
    name: record.name,
    key, // Only returned once
    prefix: record.keyPrefix,
    permissions: record.permissions,
    expiresAt: record.expiresAt,
    createdAt: record.createdAt,
  };
}

/** List all API keys for a user (without the secret). */
export async function listApiKeys(userId: string) {
  const keys = await prisma.apiKey.findMany({
    where: { userId, revokedAt: null },
    select: {
      id: true,
      name: true,
      keyPrefix: true,
      permissions: true,
      lastUsedAt: true,
      expiresAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return keys;
}

/** Revoke an API key. */
export async function revokeApiKey(id: string, userId: string) {
  const existing = await prisma.apiKey.findFirst({
    where: { id, userId, revokedAt: null },
  });

  if (!existing) throw new NotFoundError('API Key', id);

  await prisma.$transaction(async (tx) => {
    await tx.apiKey.update({
      where: { id },
      data: { revokedAt: new Date() },
    });

    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: 'API_KEY_REVOKED',
        resource: 'ApiKey',
        resourceId: id,
        metadata: { name: existing.name },
      },
    });
  });
}
