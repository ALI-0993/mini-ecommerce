import type { RequestHandler } from 'express';
import { AppError } from '../errors/app-error';
import { verifyAdminToken } from '../lib/jwt';

export const requireAdmin: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }
  try {
    const payload = verifyAdminToken(header.slice(7));
    res.locals.admin = { id: payload.sub, email: payload.email };
  } catch {
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid or expired token');
  }
  next();
};