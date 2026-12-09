'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Lock, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { checkoutSchema, type CheckoutFormValues } from '../schema';
import { createOrder, type StockIssue } from '../api';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  clearCart,
  selectCartCount,
  selectCartHydrated,
  selectCartItems,
  selectCartSubtotal,
  syncStock,
  type CartItem,
} from '@/features/cart/cart-slice';
import { OrderSummary } from '@/features/cart/components/order-summary';
import { productKeys } from '@/features/products/queries';
import { ApiError } from '@/lib/api-client';
import { formatPrice } from '@/lib/format';
import { Button, buttonStyles } from '@/components/ui/button';
import { Input } from '@/components/ui/form-field';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';

export function CheckoutView() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const items = useAppSelector(selectCartItems);
  const hydrated = useAppSelector(selectCartHydrated);
  const subtotal = useAppSelector(selectCartSubtotal);
  const count = useAppSelector(selectCartCount);
  const [stockIssues, setStockIssues] = useState<StockIssue[] | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { customerName: '', customerEmail: '', address: '', city: '', state: '', postalCode: '' },
  });

  const placeOrder = useMutation({
    mutationFn: createOrder,
    onSuccess: (order) => {
      // Stock changed on the server → every cached product list/detail is now stale
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      router.replace(`/orders/${order.id}/confirmation`);
      dispatch(clearCart());
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        if (error.code === 'INSUFFICIENT_STOCK' || error.code === 'PRODUCT_UNAVAILABLE') {
          setStockIssues(Array.isArray(error.details) ? (error.details as StockIssue[]) : []);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        if (error.code === 'VALIDATION_ERROR' && Array.isArray(error.details)) {
          // Map server field errors back onto the form inputs
          for (const d of error.details as { path: string; message: string }[]) {
            if (d.path in checkoutSchema.shape) setError(d.path as keyof CheckoutFormValues, { message: d.message });
          }
          return;
        }
      }
      toast.error(error.message || 'Could not place your order. Please try again.');
    },
  });

  const onSubmit = (values: CheckoutFormValues) => {
    setStockIssues(null);
    placeOrder.mutate({
      ...values,
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    });
  };

  const fixCart = () => {
    for (const issue of stockIssues ?? []) {
      dispatch(syncStock({ productId: issue.productId, stock: issue.available ?? 0 }));
    }
    setStockIssues(null);
    toast.success('Cart updated to match available stock');
  };

  // Order placed: show progress while navigating (prevents the "empty cart" screen flashing)
  if (placeOrder.isSuccess) {
    return (
      <div className="flex flex-col items-center py-24 text-center">
        <Spinner className="size-6 text-brand-700" />
        <p className="mt-4 text-stone-600">Order placed! Taking you to your confirmation…</p>
      </div>
    );
  }

  if (!hydrated) return <Skeleton className="h-96 w-full rounded-2xl" />;

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="size-6" />}
        title="Your cart is empty"
        description="Add some products before checking out."
        action={<Link href="/products" className={buttonStyles({ variant: 'brand' })}>Browse products</Link>}
      />
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_400px] lg:items-start">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-10">
        {stockIssues && <StockAlert issues={stockIssues} items={items} onFix={fixCart} />}

        <fieldset className="space-y-5">
          <legend className="mb-5 font-display text-2xl">Contact</legend>
          <Input label="Full name" autoComplete="name" {...register('customerName')} error={errors.customerName?.message} />
          <Input label="Email" type="email" autoComplete="email" {...register('customerEmail')} error={errors.customerEmail?.message} />
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="mb-5 font-display text-2xl">Shipping address</legend>
          <Input label="Street address" autoComplete="street-address" {...register('address')} error={errors.address?.message} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="City" autoComplete="address-level2" {...register('city')} error={errors.city?.message} />
            <Input label="State" autoComplete="address-level1" {...register('state')} error={errors.state?.message} />
          </div>
          <Input
            label="PIN code"
            inputMode="numeric"
            maxLength={6}
            autoComplete="postal-code"
            {...register('postalCode')}
            error={errors.postalCode?.message}
          />
        </fieldset>

        <div className="space-y-3">
          <Button type="submit" size="lg" variant="brand" fullWidth loading={placeOrder.isPending}>
            {!placeOrder.isPending && <Lock className="size-4" />}
            {placeOrder.isPending ? 'Placing order…' : `Place order · ${formatPrice(subtotal)}`}
          </Button>
          <p className="text-center text-xs text-stone-500">
            Demo store: no payment is taken. Prices and stock are confirmed by the server when you place the order.
          </p>
        </div>
      </form>

      <OrderSummary subtotal={subtotal} itemCount={count} items={items} />
    </div>
  );
}

function StockAlert({ issues, items, onFix }: { issues: StockIssue[]; items: CartItem[]; onFix: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600" />
        <div>
          <p className="font-medium text-stone-900">Some items in your cart just sold out or are running low</p>
          <ul className="mt-2 space-y-1 text-sm text-stone-700">
            {issues.map((issue) => {
              const name = issue.name ?? items.find((i) => i.productId === issue.productId)?.name ?? 'An item';
              return (
                <li key={issue.productId}>
                  <span className="font-medium">{name}</span>:{' '}
                  {!issue.available ? 'no longer available' : `only ${issue.available} left (you asked for ${issue.requested})`}
                </li>
              );
            })}
          </ul>
          <Button size="sm" className="mt-4" onClick={onFix}>
            Update my cart
          </Button>
        </div>
      </div>
    </div>
  );
}