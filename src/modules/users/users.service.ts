import type { Prisma } from '@prisma/client';
import { getPrisma } from '@/infrastructure/database/prisma.js';
import { cache } from '@/infrastructure/redis/cache.js';
import { hashPassword } from '@/utils/password.js';
import { ConflictError, NotFoundError } from '@/errors/app-error.js';
import { CACHE_TTL, REDIS_KEYS } from '@/config/constants.js';
import { cacheHitsTotal, cacheMissesTotal } from '@/infrastructure/metrics/metrics.js';
import type { CreateUserBody, UpdateUserBody, ListUsersQuery } from './users.schema.js';
import type { PaginationMeta } from '@/types/responses.js';

const prisma = getPrisma();

/** Fields returned for user responses. Never includes passwordHash. */
const userSelect = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  roles: {
    select: {
      role: {
        select: { name: true },
      },
    },
  },
} satisfies Prisma.UserSelect;

type UserWithRoles = Prisma.UserGetPayload<{ select: typeof userSelect }>;

/** Format a user record for API responses. */
function formatUser(user: UserWithRoles) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    status: user.status,
    roles: user.roles.map((ur) => ur.role.name),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

// ── List users ──────────────────────────────────────────

export async function listUsers(query: ListUsersQuery) {
  const { page, limit, search, status, role, sort, order } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.UserWhereInput = {
    deletedAt: null,
    ...(status && { status }),
    ...(role && {
      roles: { some: { role: { name: role } } },
    }),
    ...(search && {
      OR: [
        { firstName: { contains: search, mode: 'insensitive' as const } },
        { lastName: { contains: search, mode: 'insensitive' as const } },
        { email: { contains: search, mode: 'insensitive' as const } },
      ],
    }),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: userSelect,
      skip,
      take: limit,
      orderBy: { [sort]: order },
    }),
    prisma.user.count({ where }),
  ]);

  const meta: PaginationMeta = {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };

  return { data: users.map(formatUser), meta };
}

// ── Get user by ID ──────────────────────────────────────

export async function getUserById(id: string) {
  const cacheKey = `${REDIS_KEYS.USER}:${id}`;

  // Try cache first
  const cached = await cache.get<ReturnType<typeof formatUser>>(cacheKey);
  if (cached) {
    cacheHitsTotal.inc({ key_prefix: REDIS_KEYS.USER });
    return cached;
  }
  cacheMissesTotal.inc({ key_prefix: REDIS_KEYS.USER });

  const user = await prisma.user.findUnique({
    where: { id, deletedAt: null },
    select: userSelect,
  });

  if (!user) throw new NotFoundError('User', id);

  const formatted = formatUser(user);

  // Cache the result
  await cache.set(cacheKey, formatted, CACHE_TTL.USER);

  return formatted;
}

// ── Create user ─────────────────────────────────────────

export async function createUser(input: CreateUserBody, actorId?: string) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new ConflictError('A user with this email already exists');

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
      },
    });

    // Assign roles if provided, otherwise default to USER
    const roleNames = input.roleNames?.length ? input.roleNames : ['USER'];
    const roles = await tx.role.findMany({
      where: { name: { in: roleNames } },
    });

    if (roles.length > 0) {
      await tx.userRole.createMany({
        data: roles.map((r) => ({ userId: created.id, roleId: r.id })),
      });
    }

    // Audit
    await tx.auditLog.create({
      data: {
        actorId: actorId ?? created.id,
        action: 'USER_CREATED',
        resource: 'User',
        resourceId: created.id,
        metadata: { email: input.email, roles: roleNames },
      },
    });

    return created;
  });

  return getUserById(user.id);
}

// ── Update user ─────────────────────────────────────────

export async function updateUser(id: string, input: UpdateUserBody, actorId: string) {
  const existing = await prisma.user.findUnique({ where: { id, deletedAt: null } });
  if (!existing) throw new NotFoundError('User', id);

  await prisma.$transaction(async (tx) => {
    // Update basic fields
    const updateData: Prisma.UserUpdateInput = {};
    if (input.firstName !== undefined) updateData.firstName = input.firstName;
    if (input.lastName !== undefined) updateData.lastName = input.lastName;
    if (input.status !== undefined) updateData.status = input.status;

    await tx.user.update({ where: { id }, data: updateData });

    // Update roles if provided
    if (input.roleNames) {
      await tx.userRole.deleteMany({ where: { userId: id } });

      const roles = await tx.role.findMany({
        where: { name: { in: input.roleNames } },
      });

      if (roles.length > 0) {
        await tx.userRole.createMany({
          data: roles.map((r) => ({ userId: id, roleId: r.id })),
        });
      }
    }

    // Audit
    await tx.auditLog.create({
      data: {
        actorId,
        action: 'USER_UPDATED',
        resource: 'User',
        resourceId: id,
        metadata: input,
      },
    });
  });

  // Invalidate cache
  await cache.del(`${REDIS_KEYS.USER}:${id}`);

  return getUserById(id);
}

// ── Delete user (soft delete) ───────────────────────────

export async function deleteUser(id: string, actorId: string) {
  const existing = await prisma.user.findUnique({ where: { id, deletedAt: null } });
  if (!existing) throw new NotFoundError('User', id);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'INACTIVE' },
    });

    // Revoke all refresh tokens
    await tx.refreshToken.updateMany({
      where: { userId: id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await tx.auditLog.create({
      data: {
        actorId,
        action: 'USER_DELETED',
        resource: 'User',
        resourceId: id,
      },
    });
  });

  // Invalidate cache
  await cache.del(`${REDIS_KEYS.USER}:${id}`);
}
