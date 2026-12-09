'use client';

import { useCallback } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { PackageSearch, SlidersHorizontal, X } from 'lucide-react';
import { useProductFilters } from '../use-product-filters';
import { categoriesQuery, productListQuery } from '../queries';
import { SORT_OPTIONS, hasActiveFilters, type ProductFilters, type SortOption } from '../filters';
import { ProductGrid, ProductGridSkeleton } from './product-grid';
import { FilterPanel } from './filter-panel';
import { SearchInput } from './search-input';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Pagination } from '@/components/ui/pagination';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setFilterDrawerOpen } from '@/store/ui-slice';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';

function priceLabel({ minPrice, maxPrice }: ProductFilters) {
  const fmt = (rupees: number) => formatPrice(rupees * 100);
  if (minPrice !== undefined && maxPrice !== undefined) return `${fmt(minPrice)} – ${fmt(maxPrice)}`;
  if (minPrice !== undefined) return `From ${fmt(minPrice)}`;
  return `Up to ${fmt(maxPrice!)}`;
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-stone-900 py-1 pl-3 pr-1.5 text-xs font-medium text-white">
      {label}
      <button type="button" onClick={onRemove} aria-label={`Remove filter: ${label}`} className="rounded-full p-0.5 hover:bg-white/20">
        <X className="size-3.5" />
      </button>
    </span>
  );
}

export function ProductListing() {
  const { filters, setFilters, setPage, clearFilters } = useProductFilters();
  const dispatch = useAppDispatch();
  const drawerOpen = useAppSelector((s) => s.ui.filterDrawerOpen);

  // Server data → TanStack Query. keepPreviousData keeps the old grid visible while the next page/filter loads.
  const products = useQuery({ ...productListQuery(filters), placeholderData: keepPreviousData });
  const categories = useQuery(categoriesQuery());

  const activeCategory = categories.data?.find((c) => c.slug === filters.category);
  const closeDrawer = () => dispatch(setFilterDrawerOpen(false));
  const handleSearch = useCallback((search?: string) => setFilters({ search }, { replace: true }), [setFilters]);

  const heading = activeCategory?.name ?? (filters.search ? 'Search results' : 'Shop all');

  let content;
  if (products.isPending) {
    content = <ProductGridSkeleton />;
  } else if (products.isError) {
    content = <ErrorState title="Couldn't load products" message={products.error.message} onRetry={() => products.refetch()} />;
  } else if (products.data.items.length === 0) {
    const outOfRange = products.data.meta.total > 0;
    content = (
      <EmptyState
        icon={<PackageSearch className="size-6" />}
        title={outOfRange ? 'This page is empty' : 'No products found'}
        description={outOfRange ? 'Go back to the first page of results.' : 'Try a different search or remove some filters.'}
        action={
          outOfRange ? (
            <Button variant="secondary" onClick={() => setPage(1)}>Go to page 1</Button>
          ) : hasActiveFilters(filters) ? (
            <Button variant="secondary" onClick={clearFilters}>Clear filters</Button>
          ) : undefined
        }
      />
    );
  } else {
    const { items, meta } = products.data;
    const from = (meta.page - 1) * meta.limit + 1;
    const to = from + items.length - 1;
    content = (
      <>
        <p className="mb-5 text-sm text-stone-500" aria-live="polite">
          Showing {from}–{to} of {meta.total} products
        </p>
        <div className={cn('transition-opacity duration-200', products.isPlaceholderData && 'opacity-50')}>
          <ProductGrid products={items} />
        </div>
        <Pagination className="mt-12" page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      </>
    );
  }

  return (
    <>
      <h1 className="font-display text-4xl tracking-tight text-stone-900 sm:text-5xl">{heading}</h1>

      <div className="mt-8 lg:grid lg:grid-cols-[220px_1fr] lg:gap-12">
        <aside className="hidden lg:block" aria-label="Filters">
          <FilterPanel categories={categories.data} isLoading={categories.isPending} filters={filters} onChange={setFilters} />
        </aside>

        <div className="min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchInput value={filters.search} onSearch={handleSearch} />
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1 lg:hidden" onClick={() => dispatch(setFilterDrawerOpen(true))}>
                <SlidersHorizontal className="size-4" />
                Filters
              </Button>
              <select
                aria-label="Sort products"
                value={filters.sort}
                onChange={(e) => setFilters({ sort: e.target.value as SortOption })}
                className="h-11 flex-1 cursor-pointer rounded-full border border-stone-300 bg-white px-4 text-sm focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-500/15 sm:flex-none"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {hasActiveFilters(filters) && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {filters.search && <FilterChip label={`“${filters.search}”`} onRemove={() => setFilters({ search: undefined })} />}
              {filters.category && <FilterChip label={activeCategory?.name ?? filters.category} onRemove={() => setFilters({ category: undefined })} />}
              {(filters.minPrice !== undefined || filters.maxPrice !== undefined) && (
                <FilterChip label={priceLabel(filters)} onRemove={() => setFilters({ minPrice: undefined, maxPrice: undefined })} />
              )}
              <button type="button" onClick={clearFilters} className="ml-1 text-sm font-medium text-brand-700 hover:underline">
                Clear all
              </button>
            </div>
          )}

          <div className="mt-6">{content}</div>
        </div>
      </div>

      <Drawer open={drawerOpen} onClose={closeDrawer} title="Filters">
        <FilterPanel
          categories={categories.data}
          isLoading={categories.isPending}
          filters={filters}
          onChange={(patch) => {
            setFilters(patch);
            closeDrawer();
          }}
        />
      </Drawer>
    </>
  );
}