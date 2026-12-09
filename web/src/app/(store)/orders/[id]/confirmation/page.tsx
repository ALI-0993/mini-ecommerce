import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { fetchOrderConfirmation } from '@/features/checkout/api';
import { OrderStatusBadge } from '@/features/orders/components/order-status-badge';
import { ApiError } from '@/lib/api-client';
import { formatDate, formatPrice } from '@/lib/format';
import { Container } from '@/components/ui/container';
import { buttonStyles } from '@/components/ui/button';

export const metadata: Metadata = { title: 'Order confirmed', robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

async function getConfirmation(id: string) {
  try {
    return await fetchOrderConfirmation(id);
  } catch (error) {
    // 400 = not a valid UUID, 404 = no such order → both are "not found" to the user
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) notFound();
    throw error;
  }
}

export default async function OrderConfirmationPage({ params }: Props) {
  const { id } = await params;
  const order = await getConfirmation(id);
  const firstName = order.customerName.split(' ')[0];

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <div className="text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-brand-50 text-brand-700">
          <CheckCircle2 className="size-8" />
        </div>
        <h1 className="mt-6 font-display text-4xl tracking-tight sm:text-5xl">Thank you, {firstName}!</h1>
        <p className="mt-3 text-stone-600">Your order has been placed successfully.</p>
      </div>

      <div className="mt-10 overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <dl className="grid grid-cols-2 gap-6 border-b border-stone-200 p-6 sm:grid-cols-4">
          <div>
            <dt className="text-xs uppercase tracking-wider text-stone-500">Order</dt>
            <dd className="mt-1 font-semibold">#{order.orderNumber}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-stone-500">Placed</dt>
            <dd className="mt-1 text-sm">{formatDate(order.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-stone-500">Status</dt>
            <dd className="mt-1"><OrderStatusBadge status={order.status} /></dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-stone-500">Contact</dt>
            <dd className="mt-1 truncate text-sm">{order.customerEmail}</dd>
          </div>
        </dl>

        <ul className="divide-y divide-stone-100 px-6">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-4 text-sm">
              <div>
                <p className="font-medium text-stone-900">{item.productName}</p>
                <p className="text-stone-500">{item.quantity} × {formatPrice(item.unitPrice)}</p>
              </div>
              <p className="font-medium tabular-nums">{formatPrice(item.lineTotal)}</p>
            </li>
          ))}
        </ul>

        <div className="flex justify-between border-t border-stone-200 bg-stone-50 p-6 text-base font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{formatPrice(order.totalAmount)}</span>
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        <Link href="/products" className={buttonStyles({ variant: 'brand', size: 'lg' })}>
          Continue shopping
        </Link>
      </div>
    </Container>
  );
}