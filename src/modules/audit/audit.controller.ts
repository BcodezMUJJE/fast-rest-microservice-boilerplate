import type { FastifyReply, FastifyRequest } from 'fastify';
import { listAuditQuery } from './audit.schema.js';
import * as auditService from './audit.service.js';
import type { PaginatedResponse } from '@/types/responses.js';

export async function listAuditHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const query = listAuditQuery.parse(request.query);
  const { data, meta } = await auditService.listAuditLogs(query);

  const response: PaginatedResponse = {
    success: true,
    data,
    meta,
  };

  void reply.status(200).send(response);
}
