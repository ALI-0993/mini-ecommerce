import Image from 'next/image';
import type { ReactNode } from 'react';
import type { CartItem } from '../cart-slice';
import { formatPrice } from '@/lib/format';

type Props = { subtotal: number; itemCount: number; items?: CartItem[]; children?: ReactNode };

export function OrderSummary({ subtotal, itemCount, items, children }: Props) {
  return (
    <aside className="rounded-2xl border border-stone-200 bg-white p-6 lg:sticky lg:top-24">
      <h2 className="font-display text-2xl">Order summary</h2>

      {items && (
        <ul className="mt-5 space-y-4 border-b border-stone-200 pb-5">
          {items.map((item) => (
            <li key={item.productId} className="flex items-center gap-3">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-stone-900 text-[11px] font-semibold text-white">
                  {item.quantity}
                </span>
              </div>
              <p className="line-clamp-2 flex-1 text-sm text-stone-800">{item.name}</p>
              <p className="text-sm font-medium tabular-nums">{formatPrice(item.price * item.quantity)}</p>
            </li>
          ))}
        </ul>
      )}

      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-stone-600">Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</dt>
          <dd className="font-medium tabular-nums">{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-stone-600">Shipping</dt>
          <dd className="font-medium text-brand-700">Free</dd>
        </div>
        <div className="flex justify-between border-t border-stone-200 pt-3 text-base">
          <dt className="font-semibold">Total</dt>
          <dd className="font-semibold tabular-nums">{formatPrice(subtotal)}</dd>
        </div>
      </dl>

      {children && <div className="mt-6 space-y-3">{children}</div>}
    </aside>
  );
}