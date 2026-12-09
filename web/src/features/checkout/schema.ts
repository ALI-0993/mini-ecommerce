import { z } from 'zod';

// Mirrors the API's createOrderSchema → instant client-side feedback.
// The server still validates again: client validation is for UX, server validation is for security.
export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, 'Enter your full name').max(100),
  customerEmail: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  address: z.string().trim().min(5, 'Enter your street address').max(200),
  city: z.string().trim().min(2, 'Enter your city').max(80),
  state: z.string().trim().min(2, 'Enter your state').max(80),
  postalCode: z.string().trim().regex(/^\d{6}$/, 'PIN code must be 6 digits'),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;