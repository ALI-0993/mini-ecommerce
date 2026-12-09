import { z } from 'zod';

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to high' },
  { value: 'price_desc', label: 'Price: High to low' },
  { value: 'name_asc', label: 'Name: A to Z' },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]['value'];
const SORT_VALUES = ['newest', 'price_asc', 'price_desc', 'name_asc'] as const;

export const PAGE_SIZE = 12;

// Prices in the URL are in rupees (readable, shareable links); converted to paise only when calling the API
export type ProductFilters = {
  page: number;
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort: SortOption;
};

// .catch() → a bad value in the URL (?page=abc) falls back to a default instead of crashing
const filtersSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  search: z.string().max(100).optional().catch(undefined),
  category: z.string().max(100).optional().catch(undefined),
  minPrice: z.coerce.number().int().min(0).optional().catch(undefined),
  maxPrice: z.coerce.number().int().min(0).optional().catch(undefined),
  sort: z.enum(SORT_VALUES).catch('newest'),
});

type Getter = (key: string) => string | null | undefined;

// Works with both server searchParams and client URLSearchParams,
// so the server prefetch and the client query produce the SAME query key
export function parseFilters(get: Getter): ProductFilters {
  const read = (key: string) => {
    const value = get(key)?.trim();
    return value ? value : undefined;
  };
  const filters = filtersSchema.parse({
    page: read('page'),
    search: read('search'),
    category: read('category'),
    minPrice: read('minPrice'),
    maxPrice: read('maxPrice'),
    sort: read('sort'),
  });
  if (filters.minPrice !== undefined && filters.maxPrice !== undefined && filters.minPrice > filters.maxPrice) {
    [filters.minPrice, filters.maxPrice] = [filters.maxPrice, filters.minPrice];
  }
  return filters;
}

export function toSearchParams(filters: Partial<ProductFilters>) {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.category) params.set('category', filters.category);
  if (filters.minPrice !== undefined) params.set('minPrice', String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set('maxPrice', String(filters.maxPrice));
  if (filters.sort && filters.sort !== 'newest') params.set('sort', filters.sort);
  if (filters.page && filters.page > 1) params.set('page', String(filters.page));
  return params;
}

export const hasActiveFilters = (f: ProductFilters) =>
  Boolean(f.search || f.category || f.minPrice !== undefined || f.maxPrice !== undefined);