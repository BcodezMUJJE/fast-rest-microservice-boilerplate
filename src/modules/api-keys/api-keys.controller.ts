import type { FastifyReply, FastifyRequest } from 'fastify';
import { createApiKeySchema, apiKeyIdParam } from './api-keys.schema.js';
import * as apiKeysService from './api-keys.service.js';
import type { ApiResponse } from '@/types/responses.js';

export async function createApiKeyHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const body = createApiKeySchema.parse(request.body);
  const userId = request.currentUser!.id;

  const result = await apiKeysService.createApiKey(body, userId);

  const response: ApiResponse = {
    success: true,
    data: result,
    message: 'API key created. Store the key securely; it will not be shown again.',
  };

  void reply.status(201).send(response);
}

export async function listApiKeysHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const userId = request.currentUser!.id;
  const keys = await apiKeysService.listApiKeys(userId);

  const response: ApiResponse = {
    success: true,
    data: keys,
  };

  void reply.status(200).send(response);
}

export async function revokeApiKeyHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id } = apiKeyIdParam.parse(request.params);
  const userId = request.currentUser!.id;

  await apiKeysService.revokeApiKey(id, userId);

  void reply.status(204).send();
}
