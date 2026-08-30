import { getPrisma } from '@/infrastructure/database/prisma.js';
import { hashPassword, verifyPassword } from '@/utils/password.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken, parseDuration } from '@/utils/tokens.js';
import { AuthenticationError, ConflictError, NotFoundError } from '@/errors/app-error.js';
import { env } from '@/config/env.js';
import type { AuthResponse, AuthTokens, AuthUser, RegisterInput, LoginInput } from './auth.types.js';

const prisma = getPrisma();

/**
 * Loads a user's roles and permissions from the database and returns
 * the flattened user context used for tokens and API responses.
 */
async function buildAuthUser(userId: string): Promise<AuthUser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      roles: {
        include: {
          role: {
            include: {
              permissions: {
                include: { permission: true },
              },
            },
          },
        },
      },
    },
  });

  if (!user) throw new NotFoundError('User', userId);

  const roles = user.roles.map((ur) => ur.role.name);
  const permissions = [
    ...new Set(
      user.roles.flatMap((ur) => ur.role.permissions.map((rp) => rp.permission.name)),
    ),
  ];

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    status: user.status,
    roles,
    permissions,
  };
}

/**
 * Issue a new access + refresh token pair for a user.
 */
async function issueTokens(
  authUser: AuthUser,
  ipAddress?: string,
  userAgent?: string,
): Promise<AuthTokens> {
  const refreshExpiresAt = new Date(Date.now() + parseDuration(env.JWT_REFRESH_EXPIRES_IN));

  // Create the refresh token record first so we have the ID for the JWT
  const refreshRecord = await prisma.refreshToken.create({
    data: {
      token: crypto.randomUUID(), // placeholder, replaced below
      userId: authUser.id,
      expiresAt: refreshExpiresAt,
      ipAddress: ipAddress ?? null,
      userAgent: userAgent ?? null,
    },
  });

  const accessToken = signAccessToken({
    sub: authUser.id,
    email: authUser.email,
    roles: authUser.roles,
    permissions: authUser.permissions,
  });

  const refreshToken = signRefreshToken({
    sub: authUser.id,
    tokenId: refreshRecord.id,
  });

  // Store the signed JWT as the token value
  await prisma.refreshToken.update({
    where: { id: refreshRecord.id },
    data: { token: refreshToken },
  });

  return { accessToken, refreshToken };
}

// ── Public API ────────────────────────────────────────────

export async function register(
  input: RegisterInput,
  ipAddress?: string,
  userAgent?: string,
): Promise<AuthResponse> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new ConflictError('An account with this email already exists');
  }

  const passwordHash = await hashPassword(input.password);

  // Find the default USER role
  const userRole = await prisma.role.findUnique({ where: { name: 'USER' } });

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
      },
    });

    // Assign default role
    if (userRole) {
      await tx.userRole.create({
        data: { userId: created.id, roleId: userRole.id },
      });
    }

    // Audit log
    await tx.auditLog.create({
      data: {
        actorId: created.id,
        action: 'USER_CREATED',
        resource: 'User',
        resourceId: created.id,
        ipAddress: ipAddress ?? null,
      },
    });

    return created;
  });

  const authUser = await buildAuthUser(user.id);
  const tokens = await issueTokens(authUser, ipAddress, userAgent);

  return { user: authUser, tokens };
}

export async function login(
  input: LoginInput,
  ipAddress?: string,
  userAgent?: string,
): Promise<AuthResponse> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  // Intentionally vague error to avoid revealing whether the email exists
  if (!user) {
    throw new AuthenticationError('Invalid email or password');
  }

  if (user.status !== 'ACTIVE') {
    throw new AuthenticationError('This account is not active');
  }

  if (user.deletedAt) {
    throw new AuthenticationError('Invalid email or password');
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    // Log the failed attempt
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: 'LOGIN_FAILED',
        resource: 'Auth',
        resourceId: user.id,
        ipAddress: ipAddress ?? null,
        metadata: { reason: 'invalid_password' },
      },
    });

    throw new AuthenticationError('Invalid email or password');
  }

  const authUser = await buildAuthUser(user.id);
  const tokens = await issueTokens(authUser, ipAddress, userAgent);

  // Audit success
  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: 'LOGIN_SUCCESS',
      resource: 'Auth',
      resourceId: user.id,
      ipAddress: ipAddress ?? null,
    },
  });

  return { user: authUser, tokens };
}

export async function refresh(
  refreshToken: string,
  ipAddress?: string,
  userAgent?: string,
): Promise<AuthTokens> {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AuthenticationError('Invalid or expired refresh token');
  }

  const tokenRecord = await prisma.refreshToken.findUnique({
    where: { id: payload.tokenId },
  });

  if (!tokenRecord) {
    throw new AuthenticationError('Refresh token not found');
  }

  if (tokenRecord.revokedAt) {
    // Token reuse detected: revoke all tokens for this user as a precaution
    await prisma.refreshToken.updateMany({
      where: { userId: payload.sub, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new AuthenticationError('Refresh token has been revoked (possible token reuse detected)');
  }

  if (tokenRecord.expiresAt < new Date()) {
    throw new AuthenticationError('Refresh token has expired');
  }

  // Rotate: revoke the old token and issue new pair
  await prisma.refreshToken.update({
    where: { id: tokenRecord.id },
    data: { revokedAt: new Date() },
  });

  const authUser = await buildAuthUser(payload.sub);
  return issueTokens(authUser, ipAddress, userAgent);
}

export async function logout(refreshToken: string, actorId?: string): Promise<void> {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    // Even if the token is expired/invalid, just return success
    return;
  }

  await prisma.refreshToken.updateMany({
    where: { id: payload.tokenId, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  if (actorId) {
    await prisma.auditLog.create({
      data: {
        actorId,
        action: 'TOKEN_REVOKED',
        resource: 'RefreshToken',
        resourceId: payload.tokenId,
      },
    });
  }
}

export async function getMe(userId: string): Promise<AuthUser> {
  return buildAuthUser(userId);
}
