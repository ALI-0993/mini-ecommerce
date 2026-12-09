'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  addToCart,
  MAX_QTY_PER_ITEM,
  removeFromCart,
  selectCartCount,
  selectCartHydrated,
  selectCartItems,
  selectCartSubtotal,
  updateQuantity,
  type CartItem,
} from '../cart-slice';
import { OrderSummary } from './order-summary';
import { buttonStyles } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPrice } from '@/lib/format';

export function CartView() {
  const items = useAppSelector(selectCartItems);
  const hydrated = useAppSelector(selectCartHydrated);
  const subtotal = useAppSelector(selectCartSubtotal);
  const count = useAppSelector(selectCartCount);

  // Before localStorage is read we don't know if the cart is empty → show a skeleton, not "empty"
  if (!hydrated) return <CartSkeleton />;

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="size-6" />}
        title="Your cart is empty"
        description="Looks like you haven't added anything yet."
        action={<Link href="/products" className={buttonStyles({ variant: 'brand' })}>Start shopping</Link>}
      />
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
      <ul className="divide-y divide-stone-200 border-y border-stone-200">
        {items.map((item) => (
          <CartLine key={item.productId} item={item} />
        ))}
      </ul>
      <OrderSummary subtotal={subtotal} itemCount={count}>
        <Link href="/checkout" className={buttonStyles({ variant: 'brand', size: 'lg', fullWidth: true })}>
          Proceed to checkout
          <ArrowRight className="size-4" />
        </Link>
        <Link href="/products" className="block text-center text-sm font-medium text-stone-600 hover:text-stone-900">
          Continue shopping
        </Link>
      </OrderSummary>
    </div>
  );
}

function CartLine({ item }: { item: CartItem }) {
  const dispatch = useAppDispatch();
  const max = Math.min(item.stock, MAX_QTY_PER_ITEM);

  const handleRemove = () => {
    dispatch(removeFromCart(item.productId));
    toast(`${item.name} removed`, {
      action: { label: 'Undo', onClick: () => dispatch(addToCart(item)) },
    });
  };

  return (
    <li className="flex gap-4 py-6 sm:gap-6">
      <Link href={`/products/${item.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-stone-100 sm:size-28">
        <Image src={item.image} alt={item.name} fill sizes="112px" className="object-cover" />
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-4 sm:flex-row">
        <div className="min-w-0">
          <Link href={`/products/${item.slug}`} className="font-medium text-stone-900 hover:text-brand-700">
            {item.name}
          </Link>
          <p className="mt-1 text-sm text-stone-500">{formatPrice(item.price)} each</p>
          {item.quantity >= max && <p className="mt-1 text-xs text-amber-700">Maximum available quantity</p>}
        </div>

        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
          <QuantityStepper
            size="sm"
            value={item.quantity}
            max={max}
            label={`Quantity for ${item.name}`}
            onChange={(quantity) => dispatch(updateQuantity({ productId: item.productId, quantity }))}
          />
          <p className="font-semibold tabular-nums">{formatPrice(item.price * item.quantity)}</p>
          <button
            type="button"
            onClick={handleRemove}
            className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-red-600"
            aria-label={`Remove ${item.name} from cart`}
          >
            <Trash2 className="size-4" />
            <span className="hidden sm:inline">Remove</span>
          </button>
        </div>
      </div>
    </li>
  );
}

function CartSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex gap-4">
            <Skeleton className="size-24 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          </div>
        ))}
      </div>
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}