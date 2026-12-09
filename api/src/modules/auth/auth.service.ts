import bcrypt from 'bcryptjs';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../errors/app-error';
import { signAdminToken } from '../../lib/jwt';

export async function login(email: string, password: string) {
  const admin = await prisma.adminUser.findUnique({ where: { email } });
  const valid = admin ? await bcrypt.compare(password, admin.passwordHash) : false;

  // Same message for "no such user" and "wrong password" → no account enumeration
  if (!admin || !valid) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');

  const token = signAdminToken({ sub: admin.id, email: admin.email });
  return { token, admin: { id: admin.id, email: admin.email, name: admin.name } };
}

export async function getAdminById(id: string) {
  const admin = await prisma.adminUser.findUnique({
    where: { id },
    select: { id: true, email: true, name: true },
  });
  if (!admin) throw new AppError(401, 'UNAUTHORIZED', 'Admin no longer exists');
  return admin;
}