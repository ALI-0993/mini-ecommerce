import { apiRequest } from '@/lib/api-client';
import type { OrderConfirmation } from '@/types/api';
import type { CheckoutFormValues } from './schema';

export type CreateOrderPayload = CheckoutFormValues & {
  items: { productId: string; quantity: number }[]; // no prices: the server decides prices
};

export type StockIssue = { productId: string; name?: string; requested?: number; available?: number };

export async function createOrder(payload: CreateOrderPayload) {
  return (await apiRequest<{ id: string; orderNumber: number }>('/orders', { method: 'POST', body: payload })).data;
}

export async function fetchOrderConfirmation(id: string) {
  return (await apiRequest<OrderConfirmation>(`/orders/${encodeURIComponent(id)}/confirmation`)).data;
}