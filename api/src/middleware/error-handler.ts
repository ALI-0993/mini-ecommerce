import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError } from '../errors/app-error';
import { env } from '../config/env';

export const notFound: RequestHandler = (req, _res, next) => {
  next(new AppError(404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`));
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const send = (status: number, code: string, message: string, details?: unknown) => {
    res.status(status).json({ success: false, error: { code, message, details } });
  };

  if (err instanceof AppError) return send(err.statusCode, err.code, err.message, err.details);

  if (err instanceof ZodError) {
    return send(
      400,
      'VALIDATION_ERROR',
      'Invalid request data',
      err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    );
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') return send(409, 'CONFLICT', 'A record with this value already exists', err.meta?.target);
    if (err.code === 'P2025') return send(404, 'NOT_FOUND', 'Resource not found');
  }

  if (err?.type === 'entity.parse.failed') return send(400, 'INVALID_JSON', 'Malformed JSON body');

  console.error(err);
  send(500, 'INTERNAL_ERROR', env.NODE_ENV === 'production' ? 'Something went wrong' : String(err?.message ?? err));
};