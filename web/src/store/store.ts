import { configureStore } from '@reduxjs/toolkit';
import { cartReducer } from '@/features/cart/cart-slice';
import { uiReducer } from './ui-slice';

// A factory, not a singleton: on the server a shared store would leak state between users
export const makeStore = () =>
  configureStore({
    reducer: { cart: cartReducer, ui: uiReducer },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];