import type { OrderStatus, ProductStatus } from '@/types/api';

export type AdminProductParams = { page: number; search?: string; status?: ProductStatus };
export type AdminOrderParams = { page: number; search?: string; status?: OrderStatus };

// Everything admin lives under ['admin'] → one removeQueries() on logout wipes it all
export const adminKeys = {
  all: ['admin'] as const,
  me: () => [...adminKeys.all, 'me'] as const,
  products: () => [...adminKeys.all, 'products'] as const,
  productList: (params: AdminProductParams) => [...adminKeys.products(), 'list', params] as const,
  product: (id: string) => [...adminKeys.products(), 'detail', id] as const,
  orders: () => [...adminKeys.all, 'orders'] as const,
  orderList: (params: AdminOrderParams) => [...adminKeys.orders(), 'list', params] as const,
  order: (id: string) => [...adminKeys.orders(), 'detail', id] as const,
};