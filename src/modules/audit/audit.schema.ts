import { z } from 'zod';
import { PAGINATION } from '@/config/constants.js';

export const listAuditQuery = z.object({
  page: z.coerce.number().int().positive().default(PAGINATION.DEFAULT_PAGE),
  limit: z.coerce.number().int().positive().max(PAGINATION.MAX_LIMIT).default(PAGINATION.DEFAULT_LIMIT),
  action: z.string().optional(),
  actorId: z.string().uuid().optional(),
  resource: z.string().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

export type ListAuditQuery = z.infer<typeof listAuditQuery>;
