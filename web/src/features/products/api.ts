import { apiRequest } from '@/lib/api-client';
import type { Category, PaginationMeta, Product } from '@/types/api';
import { PAGE_SIZE, type ProductFilters } from './filters';

export type ProductPage = { items: Product[]; meta: PaginationMeta };

const toPaise = (rupees?: number) => (rupees === undefined ? undefined : rupees * 100);

export async function fetchProducts(filters: ProductFilters, signal?: AbortSignal): Promise<ProductPage> {
  const res = await apiRequest<Product[]>('/products', {
    query: {
      page: filters.page,
      limit: PAGE_SIZE,
      search: filters.search,
      category: filters.category,
      minPrice: toPaise(filters.minPrice),
      maxPrice: toPaise(filters.maxPrice),
      sort: filters.sort,
    },
    signal,
  });
  return {
    items: res.data,
    meta: res.meta ?? { page: 1, limit: PAGE_SIZE, total: res.data.length, totalPages: 1 },
  };
}

export async function fetchProductBySlug(slug: string, signal?: AbortSignal) {
  return (await apiRequest<Product>(`/products/${encodeURIComponent(slug)}`, { signal })).data;
}

export async function fetchCategories(signal?: AbortSignal) {
  return (await apiRequest<Category[]>('/categories', { signal })).data;
}