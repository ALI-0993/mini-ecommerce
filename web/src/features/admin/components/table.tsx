import { Skeleton } from '@/components/ui/skeleton';

export const tableWrap = 'overflow-hidden rounded-2xl border border-stone-200 bg-white';
export const th = 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-stone-500';
export const td = 'px-4 py-3.5 align-middle';

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className={tableWrap} aria-label="Loading">
      <div className="border-b border-stone-200 bg-stone-50/80 px-4 py-3">
        <Skeleton className="h-3 w-1/3" />
      </div>
      <div className="divide-y divide-stone-100">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-4">
            <Skeleton className="size-11 rounded-lg" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}