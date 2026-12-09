'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { toast } from 'sonner';
import { login } from '../api';
import { adminKeys } from '../../keys';
import { ApiError, tokenStorage } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/form-field';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});
type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  // Only allow internal admin paths → blocks open redirects like ?next=https://evil.com
  const next = searchParams.get('next');
  const redirectTo = next && next.startsWith('/admin') && !next.startsWith('//') ? next : '/admin/products';

  useEffect(() => {
    if (tokenStorage.get()) router.replace(redirectTo); // already signed in; the shell re-verifies the token
  }, [redirectTo, router]);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: ({ token, admin }) => {
      tokenStorage.set(token);
      queryClient.setQueryData(adminKeys.me(), admin); // shell won't need to refetch /me
      toast.success(`Welcome back, ${admin.name}`);
      router.replace(redirectTo);
    },
  });

  const errorMessage = mutation.error
    ? mutation.error instanceof ApiError && mutation.error.status === 401
      ? 'Invalid email or password'
      : mutation.error.message
    : null;

  return (
    <div className="flex min-h-dvh items-center justify-center bg-stone-100 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-display text-4xl">Nook</p>
          <p className="mt-1 text-sm text-stone-500">Admin dashboard</p>
        </div>

        <form onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate className="space-y-5 rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
          <div>
            <h1 className="text-xl font-semibold text-stone-900">Sign in</h1>
            <p className="mt-1 text-sm text-stone-500">Use your admin credentials to continue.</p>
          </div>

          {errorMessage && (
            <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
              {errorMessage}
            </div>
          )}

          <Input label="Email" type="email" autoComplete="username" {...register('email')} error={errors.email?.message} />
          <Input label="Password" type="password" autoComplete="current-password" {...register('password')} error={errors.password?.message} />

          <Button type="submit" size="lg" fullWidth loading={mutation.isPending}>
            Sign in
          </Button>
        </form>

        <p className="mt-6 text-center text-sm">
          <Link href="/" className="text-stone-500 hover:text-stone-900">← Back to store</Link>
        </p>
      </div>
    </div>
  );
}