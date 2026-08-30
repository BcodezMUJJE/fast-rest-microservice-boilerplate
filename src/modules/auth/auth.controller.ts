import type { FastifyReply, FastifyRequest } from 'fastify';
import { registerSchema, loginSchema, refreshSchema, logoutSchema } from './auth.schema.js';
import * as authService from './auth.service.js';
import type { ApiResponse } from '@/types/responses.js';
import type { AuthResponse, AuthTokens, AuthUser } from './auth.types.js';

export async function registerHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const body = registerSchema.parse(request.body);
  const ipAddress = request.ip;
  const userAgent = request.headers['user-agent'];

  const result = await authService.register(body, ipAddress, userAgent);

  const response: ApiResponse<AuthResponse> = {
    success: true,
    data: result,
    message: 'Account created successfully',
  };

  void reply.status(201).send(response);
}

export async function loginHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const body = loginSchema.parse(request.body);
  const ipAddress = request.ip;
  const userAgent = request.headers['user-agent'];

  const result = await authService.login(body, ipAddress, userAgent);

  const response: ApiResponse<AuthResponse> = {
    success: true,
    data: result,
    message: 'Logged in successfully',
  };

  void reply.status(200).send(response);
}

export async function refreshHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const body = refreshSchema.parse(request.body);
  const ipAddress = request.ip;
  const userAgent = request.headers['user-agent'];

  const tokens = await authService.refresh(body.refreshToken, ipAddress, userAgent);

  const response: ApiResponse<AuthTokens> = {
    success: true,
    data: tokens,
    message: 'Tokens refreshed successfully',
  };

  void reply.status(200).send(response);
}

export async function logoutHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const body = logoutSchema.parse(request.body);
  const actorId = request.currentUser?.id;

  await authService.logout(body.refreshToken, actorId);

  const response: ApiResponse<null> = {
    success: true,
    data: null,
    message: 'Logged out successfully',
  };

  void reply.status(200).send(response);
}

export async function getMeHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const userId = request.currentUser!.id;
  const user = await authService.getMe(userId);

  const response: ApiResponse<AuthUser> = {
    success: true,
    data: user,
  };

  void reply.status(200).send(response);
}
