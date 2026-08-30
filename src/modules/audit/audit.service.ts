import type { Prisma } from '@prisma/client';
import { getPrisma } from '@/infrastructure/database/prisma.js';
import type { ListAuditQuery } from './audit.schema.js';
import type { PaginationMeta } from '@/types/responses.js';

const prisma = getPrisma();

export async function listAuditLogs(query: ListAuditQuery) {
  const { page, limit, action, actorId, resource, from, to } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.AuditLogWhereInput = {
    ...(action && { action }),
    ...(actorId && { actorId }),
    ...(resource && { resource }),
    ...((from || to) && {
      createdAt: {
        ...(from && { gte: new Date(from) }),
        ...(to && { lte: new Date(to) }),
      },
    }),
  };

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: {
        actor: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.auditLog.count({ where }),
  ]);

  const meta: PaginationMeta = {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };

  return { data: logs, meta };
}
