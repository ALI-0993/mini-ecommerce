import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Props = { icon?: ReactNode; title: string; description?: string; action?: ReactNode; className?: string };

export function EmptyState({ icon, title, description, action, className }: Props) {
  return (
    <div className={cn('flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center', className)}>
      {icon && <div className="mb-4 rounded-full bg-stone-100 p-3 text-stone-500">{icon}</div>}
      <h3 className="font-display text-xl text-stone-900">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm text-stone-600">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}