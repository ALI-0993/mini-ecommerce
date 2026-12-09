import { z } from 'zod';
import { ORDER_STATUSES } from './order-status';

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  customerEmail: z.string().trim().toLowerCase().email('Enter a valid email'),
  address: z.string().trim().min(5, 'Enter your full address').max(200),
  city: z.string().trim().min(2, 'Enter your city').max(80),
  state: z.string().trim().min(2, 'Enter your state').max(80),
  postalCode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),
  items: z
    .array(
      z.object({
        productId: z.string().uuid('Invalid product'),
        quantity: z.number().int().min(1).max(10, 'Maximum 10 per item'),
      }),
    )
    .min(1, 'Your cart is empty')
    .max(50),
});

export const listOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(ORDER_STATUSES).optional(),
  search: z.string().trim().max(100).optional(),
});

export const updateStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) });
export const orderIdParamSchema = z.object({ id: z.string().uuid('Invalid order id') });

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type ListOrdersQuery = z.infer<typeof listOrdersQuerySchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;