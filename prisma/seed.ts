import { PrismaClient } from '@prisma/client';
import { hash } from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...\n');

  // ── Permissions ───────────────────────────────────────
  const permissionNames = [
    { name: 'users.read', description: 'View user profiles and listings' },
    { name: 'users.create', description: 'Create new user accounts' },
    { name: 'users.update', description: 'Modify existing user accounts' },
    { name: 'users.delete', description: 'Remove user accounts' },
    { name: 'roles.read', description: 'View roles and their permissions' },
    { name: 'roles.update', description: 'Modify role permission assignments' },
    { name: 'audit.read', description: 'View the audit log' },
    { name: 'apikeys.manage', description: 'Create, view, and revoke API keys' },
  ];

  const permissions: Record<string, string> = {};

  for (const perm of permissionNames) {
    const created = await prisma.permission.upsert({
      where: { name: perm.name },
      update: {},
      create: perm,
    });
    permissions[perm.name] = created.id;
  }

  console.log(`  ✓ ${permissionNames.length} permissions`);

  // ── Roles ─────────────────────────────────────────────
  const roleDefinitions = [
    {
      name: 'SUPER_ADMIN',
      description: 'Full system access with all permissions',
      permissions: Object.keys(permissions),
    },
    {
      name: 'ADMIN',
      description: 'User management and auditing capabilities',
      permissions: [
        'users.read',
        'users.create',
        'users.update',
        'users.delete',
        'roles.read',
        'audit.read',
        'apikeys.manage',
      ],
    },
    {
      name: 'USER',
      description: 'Standard user with basic read access',
      permissions: ['users.read'],
    },
    {
      name: 'VIEWER',
      description: 'Read-only access to user listings',
      permissions: ['users.read'],
    },
  ];

  const roles: Record<string, string> = {};

  for (const roleDef of roleDefinitions) {
    const role = await prisma.role.upsert({
      where: { name: roleDef.name },
      update: {},
      create: {
        name: roleDef.name,
        description: roleDef.description,
      },
    });
    roles[roleDef.name] = role.id;

    // Assign permissions to role
    for (const permName of roleDef.permissions) {
      const permId = permissions[permName];
      if (permId) {
        await prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: { roleId: role.id, permissionId: permId },
          },
          update: {},
          create: { roleId: role.id, permissionId: permId },
        });
      }
    }
  }

  console.log(`  ✓ ${roleDefinitions.length} roles with permission mappings`);

  // ── Users ─────────────────────────────────────────────
  const defaultPassword = await hash('P@ssw0rd123!');

  const users = [
    {
      email: 'kwame.asante@example.com',
      firstName: 'Kwame',
      lastName: 'Asante',
      role: 'SUPER_ADMIN',
    },
    {
      email: 'amina.nansubuga@example.com',
      firstName: 'Amina',
      lastName: 'Nansubuga',
      role: 'ADMIN',
    },
    {
      email: 'carlos.medina@example.com',
      firstName: 'Carlos',
      lastName: 'Medina',
      role: 'USER',
    },
    {
      email: 'sofia.lindgren@example.com',
      firstName: 'Sofia',
      lastName: 'Lindgren',
      role: 'USER',
    },
  ];

  for (const userData of users) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: {
        email: userData.email,
        passwordHash: defaultPassword,
        firstName: userData.firstName,
        lastName: userData.lastName,
      },
    });

    const roleId = roles[userData.role];
    if (roleId) {
      await prisma.userRole.upsert({
        where: {
          userId_roleId: { userId: user.id, roleId },
        },
        update: {},
        create: { userId: user.id, roleId },
      });
    }

    // Create an audit entry for the seed
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: 'USER_CREATED',
        resource: 'User',
        resourceId: user.id,
        metadata: { source: 'database_seed' },
      },
    });
  }

  console.log(`  ✓ ${users.length} users (password: P@ssw0rd123!)`);

  // ── Additional audit records ──────────────────────────
  const superAdmin = await prisma.user.findUnique({
    where: { email: 'kwame.asante@example.com' },
  });

  if (superAdmin) {
    await prisma.auditLog.createMany({
      data: [
        {
          actorId: superAdmin.id,
          action: 'LOGIN_SUCCESS',
          resource: 'Auth',
          resourceId: superAdmin.id,
          metadata: { userAgent: 'Seed/1.0' },
        },
        {
          actorId: superAdmin.id,
          action: 'ROLE_CHANGED',
          resource: 'Role',
          metadata: {
            roleName: 'ADMIN',
            change: 'Added users.delete permission',
          },
        },
      ],
    });
  }

  console.log('  ✓ Sample audit log entries');
  console.log('\n✅ Seed complete.\n');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
