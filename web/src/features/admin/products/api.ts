import { queryOptions } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import type { PaginationMeta, Product, ProductStatus } from '@/types/api';
import { adminKeys, type AdminProductParams } from '../keys';

export type ProductPayload = {
  name: string;
  slug?: string;
  description: string;
  price: number; // paise
  stock: number;
  categoryId: string;
  status: ProductStatus;
  images: string[];
};

export async function fetchAdminProducts(params: AdminProductParams, signal?: AbortSignal) {
  const res = await apiRequest<Product[]>('/admin/products', {
    auth: true,
    signal,
    query: { page: params.page, limit: 10, search: params.search, status: params.status },
  });
  return { items: res.data, meta: res.meta as PaginationMeta };
}

export async function fetchAdminProduct(id: string, signal?: AbortSignal) {
  return (await apiRequest<Product>(`/admin/products/${id}`, { auth: true, signal })).data;
}

export async function createProduct(payload: ProductPayload) {
  return (await apiRequest<Product>('/admin/products', { method: 'POST', body: payload, auth: true })).data;
}

export async function updateProduct(id: string, payload: ProductPayload) {
  return (await apiRequest<Product>(`/admin/products/${id}`, { method: 'PATCH', body: payload, auth: true })).data;
}

export async function deleteProduct(id: string) {
  return (await apiRequest<{ id: string }>(`/admin/products/${id}`, { method: 'DELETE', auth: true })).data;
}

export const adminProductsQuery = (params: AdminProductParams) =>
  queryOptions({ queryKey: adminKeys.productList(params), queryFn: ({ signal }) => fetchAdminProducts(params, signal) });

export const adminProductQuery = (id: string) =>
  queryOptions({ queryKey: adminKeys.product(id), queryFn: ({ signal }) => fetchAdminProduct(id, signal) });