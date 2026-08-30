import { getPrisma } from '@/infrastructure/database/prisma.js';
import { NotFoundError } from '@/errors/app-error.js';

const prisma = getPrisma();

export async function listRoles() {
  const roles = await prisma.role.findMany({
    include: {
      permissions: {
        include: { permission: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  return roles.map((role) => ({
    id: role.id,
    name: role.name,
    description: role.description,
    permissions: role.permissions.map((rp) => rp.permission.name),
    createdAt: role.createdAt,
    updatedAt: role.updatedAt,
  }));
}

export async function getRoleById(id: string) {
  const role = await prisma.role.findUnique({
    where: { id },
    include: {
      permissions: {
        include: { permission: true },
      },
      _count: { select: { users: true } },
    },
  });

  if (!role) throw new NotFoundError('Role', id);

  return {
    id: role.id,
    name: role.name,
    description: role.description,
    permissions: role.permissions.map((rp) => rp.permission.name),
    userCount: role._count.users,
    createdAt: role.createdAt,
    updatedAt: role.updatedAt,
  };
}

export async function updateRolePermissions(
  id: string,
  permissionNames: string[],
  actorId: string,
) {
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) throw new NotFoundError('Role', id);

  const permissions = await prisma.permission.findMany({
    where: { name: { in: permissionNames } },
  });

  await prisma.$transaction(async (tx) => {
    // Remove all existing permission assignments
    await tx.rolePermission.deleteMany({ where: { roleId: id } });

    // Assign the new permissions
    if (permissions.length > 0) {
      await tx.rolePermission.createMany({
        data: permissions.map((p) => ({ roleId: id, permissionId: p.id })),
      });
    }

    // Audit
    await tx.auditLog.create({
      data: {
        actorId,
        action: 'ROLE_CHANGED',
        resource: 'Role',
        resourceId: id,
        metadata: { roleName: role.name, permissions: permissionNames },
      },
    });
  });

  return getRoleById(id);
}
