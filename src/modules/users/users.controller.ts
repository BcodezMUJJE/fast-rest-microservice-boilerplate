import type { FastifyReply, FastifyRequest } from 'fastify';
import {
  createUserSchema,
  updateUserSchema,
  listUsersQuery,
  userIdParam,
} from './users.schema.js';
import * as usersService from './users.service.js';
import type { ApiResponse, PaginatedResponse } from '@/types/responses.js';

export async function listUsersHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const query = listUsersQuery.parse(request.query);
  const { data, meta } = await usersService.listUsers(query);

  const response: PaginatedResponse = {
    success: true,
    data,
    meta,
  };

  void reply.status(200).send(response);
}

export async function getUserHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id } = userIdParam.parse(request.params);
  const user = await usersService.getUserById(id);

  const response: ApiResponse = {
    success: true,
    data: user,
  };

  void reply.status(200).send(response);
}

export async function createUserHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const body = createUserSchema.parse(request.body);
  const actorId = request.currentUser!.id;

  const user = await usersService.createUser(body, actorId);

  const response: ApiResponse = {
    success: true,
    data: user,
    message: 'User created successfully',
  };

  void reply.status(201).send(response);
}

export async function updateUserHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id } = userIdParam.parse(request.params);
  const body = updateUserSchema.parse(request.body);
  const actorId = request.currentUser!.id;

  const user = await usersService.updateUser(id, body, actorId);

  const response: ApiResponse = {
    success: true,
    data: user,
    message: 'User updated successfully',
  };

  void reply.status(200).send(response);
}

export async function deleteUserHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { id } = userIdParam.parse(request.params);
  const actorId = request.currentUser!.id;

  await usersService.deleteUser(id, actorId);

  void reply.status(204).send();
}
