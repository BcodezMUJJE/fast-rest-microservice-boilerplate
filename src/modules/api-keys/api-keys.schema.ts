import { z } from 'zod';

export const createApiKeySchema = z.object({
  name: z.string().min(1, 'API key name is required').max(100),
  permissions: z.array(z.string()).optional(),
  expiresInDays: z.number().int().positive().optional(),
});

export const apiKeyIdParam = z.object({
  id: z.string().uuid('Invalid API key ID format'),
});

export type CreateApiKeyBody = z.infer<typeof createApiKeySchema>;
