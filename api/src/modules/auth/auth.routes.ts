import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { validate } from '../../middleware/validate';
import { requireAdmin } from '../../middleware/require-admin';
import { loginSchema } from './auth.schema';
import * as ctrl from './auth.controller';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { code: 'TOO_MANY_REQUESTS', message: 'Too many login attempts. Try again later.' } },
});

export const authRoutes = Router();
authRoutes.post('/login', loginLimiter, validate({ body: loginSchema }), ctrl.login);
authRoutes.get('/me', requireAdmin, ctrl.me);