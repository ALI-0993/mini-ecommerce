'use client';

import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/cn';

type Props = {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  size?: 'sm' | 'md';
  label?: string;
};

export function QuantityStepper({ value, min = 1, max, onChange, size = 'md', label = 'Quantity' }: Props) {
  const btn = cn(
    'inline-flex items-center justify-center text-stone-700 transition-colors hover:bg-stone-100 disabled:pointer-events-none disabled:opacity-30',
    size === 'sm' ? 'size-8' : 'size-10',
  );
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-full border border-stone-300 bg-white">
      <button type="button" className={cn(btn, 'rounded-l-full')} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <Minus className="size-4" />
      </button>
      <span aria-live="polite" className={cn('text-center text-sm font-medium tabular-nums', size === 'sm' ? 'min-w-7' : 'min-w-9')}>
        {value}
      </span>
      <button type="button" className={cn(btn, 'rounded-r-full')} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Plus className="size-4" />
      </button>
    </div>
  );
}