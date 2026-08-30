import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError } from '@/errors/app-error.js';
import { logger } from '@/infrastructure/logger/logger.js';
import { errorsTotal } from '@/infrastructure/metrics/metrics.js';
import { env } from '@/config/env.js';
import type { ApiErrorResponse } from '@/types/responses.js';

/**
 * Central error handler for Fastify.
 *
 * Maps known error types to safe API responses while logging internal details.
 * Never exposes stack traces or sensitive implementation details in production.
 */
export function errorHandler(
  error: FastifyError | Error,
  request: FastifyRequest,
  reply: FastifyReply,
): void {
  const requestId = request.id;

  // ── Application errors ──────────────────────────────
  if (error instanceof AppError) {
    if (!error.isOperational) {
      logger.error({ err: error, requestId }, 'Non-operational error');
    } else {
      logger.warn({ code: error.code, requestId }, error.message);
    }

    errorsTotal.inc({ type: error.code });

    const response: ApiErrorResponse = {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
        requestId,
      },
    };

    void reply.status(error.statusCode).send(response);
    return;
  }

  // ── Zod validation errors ───────────────────────────
  if (error instanceof ZodError) {
    errorsTotal.inc({ type: 'VALIDATION_ERROR' });

    const response: ApiErrorResponse = {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'The request contains invalid data',
        details: error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
        requestId,
      },
    };

    void reply.status(422).send(response);
    return;
  }

  // ── Prisma known request errors ─────────────────────
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    errorsTotal.inc({ type: 'DATABASE_ERROR' });

    // Unique constraint violation
    if (error.code === 'P2002') {
      const target = (error.meta?.target as string[])?.join(', ') ?? 'field';
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'CONFLICT',
          message: `A record with this ${target} already exists`,
          requestId,
        },
      };
      void reply.status(409).send(response);
      return;
    }

    // Record not found
    if (error.code === 'P2025') {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'The requested record was not found',
          requestId,
        },
      };
      void reply.status(404).send(response);
      return;
    }

    logger.error({ err: error, requestId }, 'Prisma error');
    const response: ApiErrorResponse = {
      success: false,
      error: {
        code: 'DATABASE_ERROR',
        message: 'A database error occurred',
        requestId,
      },
    };
    void reply.status(500).send(response);
    return;
  }

  // ── Fastify-level errors (rate limit, body parse, etc.) ──
  if ('statusCode' in error && typeof error.statusCode === 'number') {
    const fastifyError = error as FastifyError;
    errorsTotal.inc({ type: fastifyError.code || 'FASTIFY_ERROR' });

    const response: ApiErrorResponse = {
      success: false,
      error: {
        code: fastifyError.code || 'REQUEST_ERROR',
        message: fastifyError.message,
        requestId,
      },
    };

    void reply.status(fastifyError.statusCode ?? 500).send(response);
    return;
  }

  // ── Unhandled errors ────────────────────────────────
  logger.error({ err: error, requestId }, 'Unhandled error');
  errorsTotal.inc({ type: 'UNHANDLED_ERROR' });

  const response: ApiErrorResponse = {
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message:
        env.NODE_ENV === 'development'
          ? error.message
          : 'An unexpected error occurred',
      requestId,
    },
  };

  void reply.status(500).send(response);
}
