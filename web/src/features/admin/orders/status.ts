import type { OrderStatus } from '@/types/api';

// Mirrors the API's transition map. Used ONLY for the optimistic UI;
// the server is still the authority and rejects invalid transitions with 422.
export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['PAID', 'CANCELLED'],
  PAID: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export const STATUS_ACTIONS: Partial<Record<OrderStatus, { label: string; variant: 'brand' | 'secondary'; className?: string }>> = {
  PAID: { label: 'Mark as paid', variant: 'brand' },
  SHIPPED: { label: 'Mark as shipped', variant: 'brand' },
  DELIVERED: { label: 'Mark as delivered', variant: 'brand' },
  CANCELLED: {
    label: 'Cancel order',
    variant: 'secondary',
    className: 'border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700',
  },
};