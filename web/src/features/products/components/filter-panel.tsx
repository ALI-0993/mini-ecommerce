'use client';

import { useState, type FormEvent } from 'react';
import type { Category } from '@/types/api';
import type { ProductFilters } from '../filters';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';

type Props = {
  categories?: Category[];
  isLoading: boolean;
  filters: ProductFilters;
  onChange: (patch: Partial<ProductFilters>) => void;
};

const headingClass = 'text-xs font-semibold uppercase tracking-wider text-stone-500';

export function FilterPanel({ categories, isLoading, filters, onChange }: Props) {
  return (
    <div className="space-y-8">
      <section>
        <h3 className={headingClass}>Category</h3>
        <ul className="mt-3 space-y-1">
          <li>
            <CategoryButton label="All products" active={!filters.category} onClick={() => onChange({ category: undefined })} />
          </li>
          {isLoading
            ? Array.from({ length: 5 }, (_, i) => (
                <li key={i}>
                  <Skeleton className="h-9 w-full" />
                </li>
              ))
            : categories?.map((c) => (
                <li key={c.id}>
                  <CategoryButton
                    label={c.name}
                    count={c._count?.products}
                    active={filters.category === c.slug}
                    onClick={() => onChange({ category: c.slug })}
                  />
                </li>
              ))}
        </ul>
      </section>

      {/* key resets the inputs whenever the URL's price range changes */}
      <PriceFilter
        key={`${filters.minPrice ?? ''}-${filters.maxPrice ?? ''}`}
        min={filters.minPrice}
        max={filters.maxPrice}
        onApply={(minPrice, maxPrice) => onChange({ minPrice, maxPrice })}
      />
    </div>
  );
}

function CategoryButton({ label, count, active, onClick }: { label: string; count?: number; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors',
        active ? 'bg-brand-50 font-medium text-brand-800' : 'text-stone-700 hover:bg-stone-100',
      )}
    >
      <span>{label}</span>
      {count !== undefined && <span className="text-xs text-stone-400">{count}</span>}
    </button>
  );
}

const priceInputClass =
  'h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-500/15';

function PriceFilter({ min, max, onApply }: { min?: number; max?: number; onApply: (min?: number, max?: number) => void }) {
  const [minText, setMinText] = useState(min?.toString() ?? '');
  const [maxText, setMaxText] = useState(max?.toString() ?? '');

  const toNumber = (value: string) => {
    const n = Number(value);
    return value.trim() === '' || !Number.isFinite(n) || n < 0 ? undefined : Math.floor(n);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onApply(toNumber(minText), toNumber(maxText));
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3 className={headingClass}>Price (₹)</h3>
      <div className="mt-3 flex items-center gap-2">
        <input type="number" inputMode="numeric" min={0} placeholder="Min" aria-label="Minimum price in rupees" value={minText} onChange={(e) => setMinText(e.target.value)} className={priceInputClass} />
        <span className="text-stone-400">–</span>
        <input type="number" inputMode="numeric" min={0} placeholder="Max" aria-label="Maximum price in rupees" value={maxText} onChange={(e) => setMaxText(e.target.value)} className={priceInputClass} />
      </div>
      <div className="mt-3 flex gap-2">
        <Button type="submit" size="sm" variant="secondary" className="flex-1">
          Apply
        </Button>
        {(min !== undefined || max !== undefined) && (
          <Button size="sm" variant="ghost" onClick={() => onApply(undefined, undefined)}>
            Reset
          </Button>
        )}
      </div>
    </form>
  );
}