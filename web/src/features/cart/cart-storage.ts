import { z } from 'zod';
import type { CartItem } from './cart-slice';

const STORAGE_KEY = 'nook_cart_v1'; // versioned: bump if the shape changes

const cartSchema = z.array(
  z.object({
    productId: z.string(),
    slug: z.string(),
    name: z.string(),
    price: z.number().int().nonnegative(),
    image: z.string(),
    stock: z.number().int().nonnegative(),
    quantity: z.number().int().positive(),
  }),
);

// localStorage can contain anything (old versions, manual edits) → validate before trusting it
export function loadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = cartSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // storage full or disabled (private mode) — cart still works for this session
  }
}