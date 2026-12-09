'use client';

import { AlertTriangle } from 'lucide-react';
import { Button } from './button';
import { cn } from '@/lib/cn';

type Props = { title?: string; message?: string; onRetry?: () => void; className?: string };

export function ErrorState({ title = 'Something went wrong', message, onRetry, className }: Props) {
  return (
    <div role="alert" className={cn('flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/50 px-6 py-14 text-center', className)}>
      <div className="mb-4 rounded-full bg-red-100 p-3 text-red-600">
        <AlertTriangle className="size-6" />
      </div>
      <h3 className="font-display text-xl text-stone-900">{title}</h3>
      {message && <p className="mt-2 max-w-sm text-sm text-stone-600">{message}</p>}
      {onRetry && (
        <Button variant="secondary" className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}