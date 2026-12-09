'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'sonner';
import { makeStore } from '@/store/store';
import { getQueryClient } from '@/lib/query-client';
import { hydrateCart } from '@/features/cart/cart-slice';
import { loadCart, saveCart } from '@/features/cart/cart-storage';

export function Providers({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore); // created once per browser tab
  const queryClient = getQueryClient();

  // Load the cart AFTER mount: the server can't see localStorage, so reading it
  // during render would make server and client HTML differ (hydration mismatch)
  useEffect(() => {
    store.dispatch(hydrateCart(loadCart()));
    let previous = store.getState().cart.items;
    return store.subscribe(() => {
      const { items, hydrated } = store.getState().cart;
      if (hydrated && items !== previous) {
        previous = items;
        saveCart(items);
      }
    });
  }, [store]);

  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster position="top-center" richColors closeButton />
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </ReduxProvider>
  );
}