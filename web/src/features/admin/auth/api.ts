import { queryOptions } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { adminKeys } from '../keys';

export type AdminUser = { id: string; email: string; name: string };

export async function login(credentials: { email: string; password: string }) {
  return (await apiRequest<{ token: string; admin: AdminUser }>('/auth/login', { method: 'POST', body: credentials })).data;
}

export async function fetchMe() {
  return (await apiRequest<AdminUser>('/auth/me', { auth: true })).data;
}

export const adminMeQuery = () =>
  queryOptions({ queryKey: adminKeys.me(), queryFn: fetchMe, staleTime: 5 * 60 * 1000, retry: false });