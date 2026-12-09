import { queryOptions } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import type { Order, OrderStatus, OrderSummary, PaginationMeta } from '@/types/api';
import { adminKeys, type AdminOrderParams } from '../keys';

export async function fetchAdminOrders(params: AdminOrderParams, signal?: AbortSignal) {
  const res = await apiRequest<OrderSummary[]>('/admin/orders', {
    auth: true,
    signal,
    query: { page: params.page, limit: 10, search: params.search, status: params.status },
  });
  return { items: res.data, meta: res.meta as PaginationMeta };
}

export async function fetchAdminOrder(id: string, signal?: AbortSignal) {
  return (await apiRequest<Order>(`/admin/orders/${id}`, { auth: true, signal })).data;
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  return (await apiRequest<Order>(`/admin/orders/${id}/status`, { method: 'PATCH', body: { status }, auth: true })).data;
}

export const adminOrdersQuery = (params: AdminOrderParams) =>
  queryOptions({ queryKey: adminKeys.orderList(params), queryFn: ({ signal }) => fetchAdminOrders(params, signal) });

export const adminOrderQuery = (id: string) =>
  queryOptions({ queryKey: adminKeys.order(id), queryFn: ({ signal }) => fetchAdminOrder(id, signal) });