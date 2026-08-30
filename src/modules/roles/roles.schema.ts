import { z } from 'zod';

export const roleIdParam = z.object({
  id: z.string().uuid('Invalid role ID format'),
});

export const updateRolePermissionsSchema = z.object({
  permissionNames: z.array(z.string()).min(1, 'At least one permission is required'),
});

export type UpdateRolePermissionsBody = z.infer<typeof updateRolePermissionsSchema>;
