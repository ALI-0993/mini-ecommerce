import type { RequestHandler } from 'express';
import * as authService from './auth.service';
import { sendSuccess } from '../../utils/response';
import type { LoginInput } from './auth.schema';

export const login: RequestHandler = async (req, res) => {
  const { email, password } = req.body as LoginInput;
  sendSuccess(res, await authService.login(email, password));
};

export const me: RequestHandler = async (_req, res) => {
  sendSuccess(res, await authService.getAdminById(res.locals.admin.id));
};