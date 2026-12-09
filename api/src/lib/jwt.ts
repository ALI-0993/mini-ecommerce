import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export type AdminTokenPayload = { sub: string; email: string };

export const signAdminToken = (payload: AdminTokenPayload) =>
  jwt.sign(payload, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });

export const verifyAdminToken = (token: string) =>
  jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }) as AdminTokenPayload & jwt.JwtPayload;