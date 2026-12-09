'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Mail, MapPin, PackageX } from 'lucide-react';
import { toast } from 'sonner';
import type { Order, OrderStatus } from '@/types/api';
import { adminOrderQuery, updateOrderStatus } from '../api';
import { ALLOWED_TRANSITIONS, STATUS_ACTIONS } from '../status';
import { adminKeys } from '../../keys';
import { PageHeader } from '../../components/page-header';
import { productKeys } from '@/features/products/queries';
import { ORDER_STATUS_META, OrderStatusBadge } from '@/features/orders/components/order-status-badge';
import { ApiError } from '@/lib/api-client';
import { formatDate, formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';
import { Button, buttonStyles } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';

export function OrderDetailView({ id }: { id: string }) {
  const queryClient = useQueryClient();
  const order = useQuery(adminOrderQuery(id));
  const [confirmCancel, setConfirmCancel] = useState(false);

  // ── Optimistic update ──────────────────────────────────────────────
  const updateStatus = useMutation({
    mutationFn: (status: OrderStatus) => updateOrderStatus(id, status),

    // 1. Runs BEFORE the request: update the UI immediately
    onMutate: async (status) => {
      // Stop any in-flight refetch from overwriting our optimistic value
      await queryClient.cancelQueries({ queryKey: adminKeys.order(id) });
      // Snapshot the current value so we can roll back
      const previous = queryClient.getQueryData<Order>(adminKeys.order(id));
      // Write the new status (and next allowed actions) into the cache
      queryClient.setQueryData<Order>(adminKeys.order(id), (old) =>
        old ? { ...old, status, allowedTransitions: ALLOWED_TRANSITIONS[status] } : old,
      );
      return { previous };
    },

    // 2a. Request failed: restore the snapshot
    onError: (error, _status, context) => {
      if (context?.previous) queryClient.setQueryData(adminKeys.order(id), context.previous);
      toast.error(error.message || 'Could not update the status');
    },

    // 2b. Request succeeded: replace the optimistic guess with the server's truth
    onSuccess: (updated) => {
      queryClient.setQueryData(adminKeys.order(id), updated);
      toast.success(`Order #${updated.orderNumber} is now ${ORDER_STATUS_META[updated.status].label.toLowerCase()}`);
    },

    // 3. Either way: refresh related caches
    onSettled: (_data, _error, status) => {
      queryClient.invalidateQueries({ queryKey: [...adminKeys.orders(), 'list'] });
      if (status === 'CANCELLED') {
        // Cancelling restocks items → product stock changed everywhere
        queryClient.invalidateQueries({ queryKey: adminKeys.products() });
        queryClient.invalidateQueries({ queryKey: productKeys.all });
      }
    },
  });

  const changeStatus = (status: OrderStatus) => {
    if (status === 'CANCELLED') setConfirmCancel(true);
    else updateStatus.mutate(status);
  };

  if (order.isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-56" />
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (order.isError) {
    const notFound = order.error instanceof ApiError && (order.error.status === 404 || order.error.status === 400);
    return notFound ? (
      <EmptyState
        icon={<PackageX className="size-6" />}
        title="Order not found"
        action={<Link href="/admin/orders" className={buttonStyles({ variant: 'secondary' })}>Back to orders</Link>}
      />
    ) : (
      <ErrorState message={order.error.message} onRetry={() => order.refetch()} />
    );
  }

  const o = order.data;

  return (
    <>
      <PageHeader
        title={`Order #${o.orderNumber}`}
        description={`Placed ${formatDate(o.createdAt)}`}
        back={{ href: '/admin/orders', label: 'Orders' }}
        actions={<OrderStatusBadge status={o.status} />}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
        <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <h2 className="border-b border-stone-200 px-6 py-4 font-semibold">Items ({o.items.length})</h2>
          <ul className="divide-y divide-stone-100">
            {o.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-4 px-6 py-4 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-stone-900">
                    {item.productId ? (
                      <Link href={`/admin/products/${item.productId}/edit`} className="hover:text-brand-700">{item.productName}</Link>
                    ) : (
                      item.productName
                    )}
                  </p>
                  <p className="text-stone-500">
                    {item.quantity} × {formatPrice(item.unitPrice)}
                    {!item.productId && ' · product since deleted'}
                  </p>
                </div>
                <p className="font-medium tabular-nums">{formatPrice(item.lineTotal)}</p>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-stone-200 bg-stone-50 px-6 py-4 font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{formatPrice(o.totalAmount)}</span>
          </div>
        </section>

        <div className="space-y-6">
          <section className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Fulfilment</h2>
              {updateStatus.isPending && (
                <span className="inline-flex items-center gap-1.5 text-xs text-stone-500">
                  <Spinner className="size-3" />
                  Saving…
                </span>
              )}
            </div>

            <StatusTimeline status={o.status} />

            {o.allowedTransitions.length > 0 ? (
              <div className="flex flex-col gap-2">
                {o.allowedTransitions.map((status) => {
                  const action = STATUS_ACTIONS[status];
                  if (!action) return null;
                  return (
                    <Button
                      key={status}
                      variant={action.variant}
                      fullWidth
                      className={action.className}
                      disabled={updateStatus.isPending}
                      onClick={() => changeStatus(status)}
                    >
                      {action.label}
                    </Button>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-stone-500">
                This order is {ORDER_STATUS_META[o.status].label.toLowerCase()}. No further changes are possible.
              </p>
            )}
          </section>

          <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-6 text-sm">
            <h2 className="font-semibold">Customer</h2>
            <p className="font-medium text-stone-900">{o.customerName}</p>
            <a href={`mailto:${o.customerEmail}`} className="inline-flex items-center gap-2 text-stone-600 hover:text-brand-700">
              <Mail className="size-4" />
              {o.customerEmail}
            </a>
          </section>

          <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-6 text-sm">
            <h2 className="font-semibold">Shipping address</h2>
            <div className="flex gap-2 text-stone-600">
              <MapPin className="mt-0.5 size-4 shrink-0" />
              <address className="not-italic leading-relaxed">
                {o.address}
                <br />
                {o.city}, {o.state} {o.postalCode}
              </address>
            </div>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        title={`Cancel order #${o.orderNumber}?`}
        description="All items will be returned to stock. This cannot be undone."
        confirmLabel="Cancel order"
        onConfirm={() => {
          setConfirmCancel(false);
          updateStatus.mutate('CANCELLED');
        }}
        onCancel={() => setConfirmCancel(false)}
      />
    </>
  );
}

const FLOW: OrderStatus[] = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED'];

function StatusTimeline({ status }: { status: OrderStatus }) {
  if (status === 'CANCELLED') {
    return (
      <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
        This order was cancelled and its items were returned to stock.
      </div>
    );
  }

  const current = FLOW.indexOf(status);
  return (
    <ol className="flex items-start">
      {FLOW.map((step, i) => (
        <li key={step} className="flex flex-1 items-start last:flex-none">
          <div className="flex flex-col items-center gap-1.5">
            <span
              className={cn(
                'flex size-7 items-center justify-center rounded-full text-xs font-semibold transition-colors',
                i <= current ? 'bg-brand-700 text-white' : 'bg-stone-100 text-stone-400',
              )}
            >
              {i < current ? <Check className="size-3.5" /> : i + 1}
            </span>
            <span className={cn('text-[11px] font-medium', i <= current ? 'text-stone-900' : 'text-stone-400')}>
              {ORDER_STATUS_META[step].label}
            </span>
          </div>
          {i < FLOW.length - 1 && (
            <div className={cn('mx-1 mt-3.5 h-0.5 flex-1 rounded transition-colors', i < current ? 'bg-brand-700' : 'bg-stone-200')} />
          )}
        </li>
      ))}
    </ol>
  );
}