import { queryOptions } from '@tanstack/react-query';
import { fetchCategories, fetchProductBySlug, fetchProducts } from './api';
import type { ProductFilters } from './filters';

// Query key factory: one place defines every key, so invalidation can target
// ['products'] (everything) or a single list/detail precisely
export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (filters: ProductFilters) => [...productKeys.lists(), filters] as const,
  detail: (slug: string) => [...productKeys.all, 'detail', slug] as const,
};

export const categoryKeys = { all: ['categories'] as const };

// queryOptions = reusable config shared by server prefetch and client useQuery
export const productListQuery = (filters: ProductFilters) =>
  queryOptions({
    queryKey: productKeys.list(filters),
    queryFn: ({ signal }) => fetchProducts(filters, signal),
  });

export const productDetailQuery = (slug: string) =>
  queryOptions({
    queryKey: productKeys.detail(slug),
    queryFn: ({ signal }) => fetchProductBySlug(slug, signal),
  });

export const categoriesQuery = () =>
  queryOptions({
    queryKey: categoryKeys.all,
    queryFn: ({ signal }) => fetchCategories(signal),
    staleTime: 5 * 60 * 1000, // categories rarely change
  });