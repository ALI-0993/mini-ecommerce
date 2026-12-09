import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/store/store';

export const MAX_QTY_PER_ITEM = 10;

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number; // paise, display only — server recalculates at checkout
  image: string;
  stock: number;
  quantity: number;
};

type CartState = { items: CartItem[]; hydrated: boolean };
const initialState: CartState = { items: [], hydrated: false };

const maxFor = (stock: number) => Math.min(stock, MAX_QTY_PER_ITEM);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<Omit<CartItem, 'quantity'> & { quantity?: number }>) {
      const { quantity = 1, ...product } = action.payload;
      const max = maxFor(product.stock);
      if (max < 1) return;
      const existing = state.items.find((i) => i.productId === product.productId);
      if (existing) {
        Object.assign(existing, product); // refresh price/stock snapshot
        existing.quantity = Math.min(existing.quantity + quantity, max);
      } else {
        state.items.push({ ...product, quantity: Math.min(quantity, max) });
      }
    },
    updateQuantity(state, action: PayloadAction<{ productId: string; quantity: number }>) {
      const item = state.items.find((i) => i.productId === action.payload.productId);
      if (!item) return;
      item.quantity = Math.max(1, Math.min(action.payload.quantity, maxFor(item.stock)));
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.productId !== action.payload);
    },
    clearCart(state) {
      state.items = [];
    },
    hydrateCart(state, action: PayloadAction<CartItem[]>) {
      state.items = action.payload;
      state.hydrated = true;
    },
        // Used when checkout reports that stock changed: clamp quantity or drop the item
    syncStock(state, action: PayloadAction<{ productId: string; stock: number }>) {
      const { productId, stock } = action.payload;
      if (stock <= 0) {
        state.items = state.items.filter((i) => i.productId !== productId);
        return;
      }
      const item = state.items.find((i) => i.productId === productId);
      if (!item) return;
      item.stock = stock;
      item.quantity = Math.min(item.quantity, maxFor(stock));
    },
  },
});

export const { addToCart, updateQuantity, removeFromCart, clearCart, hydrateCart, syncStock } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;

export const selectCartItems = (s: RootState) => s.cart.items;
export const selectCartHydrated = (s: RootState) => s.cart.hydrated;
export const selectCartCount = (s: RootState) => s.cart.items.reduce((n, i) => n + i.quantity, 0);
export const selectCartSubtotal = (s: RootState) => s.cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);