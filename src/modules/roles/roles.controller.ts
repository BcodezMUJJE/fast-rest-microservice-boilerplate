import type { FastifyReply, FastifyRequest } from 'fastify';
import { roleIdParam, updateRolePermissionsSchema } from './roles.schema.js';
import * as rolesService from './roles.service.js';
import type { ApiResponse } from '@/types/responses.js';

export async function listRolesHandler(
  _request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const roles = await rolesService.listRoles();

  const response: ApiResponse = {
    success: true,
    data: roles,
  };

  void reply.status(200).send(response);
}

export async function getRoleHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id } = roleIdParam.parse(request.params);
  const role = await rolesService.getRoleById(id);

  const response: ApiResponse = {
    success: true,
    data: role,
  };

  void reply.status(200).send(response);
}

export async function updateRolePermissionsHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id } = roleIdParam.parse(request.params);
  const body = updateRolePermissionsSchema.parse(request.body);
  const actorId = request.currentUser!.id;

  const role = await rolesService.updateRolePermissions(id, body.permissionNames, actorId);

  const response: ApiResponse = {
    success: true,
    data: role,
    message: 'Role permissions updated successfully',
  };

  void reply.status(200).send(response);
}
