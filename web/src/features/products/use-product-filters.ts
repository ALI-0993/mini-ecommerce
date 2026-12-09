'use client';

import { useCallback, useMemo } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { parseFilters, toSearchParams, type ProductFilters } from './filters';

type NavigateOptions = { replace?: boolean };

// The URL is the single source of truth for listing filters.
// Native history.pushState is integrated with Next's router: useSearchParams updates,
// but the server component does NOT re-run. TanStack Query fetches on the client instead.
export function useProductFilters() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const filters = useMemo(() => parseFilters((key) => searchParams.get(key)), [searchParams]);

  const navigate = useCallback(
    (next: Partial<ProductFilters>, { replace = false }: NavigateOptions = {}) => {
      const qs = toSearchParams(next).toString();
      const url = qs ? `${pathname}?${qs}` : pathname;
      if (replace) window.history.replaceState(null, '', url);
      else window.history.pushState(null, '', url);
    },
    [pathname],
  );

  // Any filter change resets to page 1 (page 3 of old results is meaningless for new filters)
  const setFilters = useCallback(
    (patch: Partial<ProductFilters>, options?: NavigateOptions) => navigate({ ...filters, page: 1, ...patch }, options),
    [filters, navigate],
  );

  const setPage = useCallback(
    (page: number) => {
      navigate({ ...filters, page });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [filters, navigate],
  );

  const clearFilters = useCallback(() => navigate({ sort: filters.sort }), [filters.sort, navigate]);

  return { filters, setFilters, setPage, clearFilters };
}