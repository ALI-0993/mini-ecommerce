'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ChevronRight, Inbox } from 'lucide-react';
import type { OrderStatus } from '@/types/api';
import { adminOrdersQuery } from '../api';
import type { AdminOrderParams } from '../../keys';
import { PageHeader } from '../../components/page-header';
import { TableSkeleton, tableWrap, td, th } from '../../components/table';
import { SearchInput } from '@/features/products/components/search-input';
import { OrderStatusBadge } from '@/features/orders/components/order-status-badge';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Pagination } from '@/components/ui/pagination';
import { formatDate, formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';

const TABS: { value?: OrderStatus; label: string }[] = [
  { label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'PAID', label: 'Paid' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export function AdminOrdersView() {
  const router = useRouter();
  const [params, setParams] = useState<AdminOrderParams>({ page: 1 });
  const orders = useQuery({ ...adminOrdersQuery(params), placeholderData: keepPreviousData });

  const handleSearch = useCallback((search?: string) => setParams((p) => ({ ...p, search, page: 1 })), []);

  let content;
  if (orders.isPending) {
    content = <TableSkeleton />;
  } else if (orders.isError) {
    content = <ErrorState title="Couldn't load orders" message={orders.error.message} onRetry={() => orders.refetch()} />;
  } else if (orders.data.items.length === 0) {
    const filtered = Boolean(params.search || params.status);
    content = (
      <EmptyState
        icon={<Inbox className="size-6" />}
        title={filtered ? 'No orders match' : 'No orders yet'}
        description={filtered ? 'Try another status or search term.' : 'Orders placed in the store will appear here.'}
      />
    );
  } else {
    const { items, meta } = orders.data;
    content = (
      <div className={tableWrap}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-stone-200 bg-stone-50/80">
              <tr>
                <th className={th}>Order</th>
                <th className={th}>Customer</th>
                <th className={th}>Date</th>
                <th className={cn(th, 'text-right')}>Items</th>
                <th className={cn(th, 'text-right')}>Total</th>
                <th className={th}>Status</th>
                <th className={th}><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody className={cn('divide-y divide-stone-100 transition-opacity', orders.isPlaceholderData && 'opacity-50')}>
              {items.map((o) => (
                <tr key={o.id} onClick={() => router.push(`/admin/orders/${o.id}`)} className="cursor-pointer hover:bg-stone-50/60">
                  <td className={td}>
                    <Link href={`/admin/orders/${o.id}`} onClick={(e) => e.stopPropagation()} className="font-semibold text-stone-900 hover:text-brand-700">
                      #{o.orderNumber}
                    </Link>
                  </td>
                  <td className={td}>
                    <p className="font-medium text-stone-900">{o.customerName}</p>
                    <p className="text-xs text-stone-500">{o.customerEmail}</p>
                  </td>
                  <td className={cn(td, 'whitespace-nowrap text-stone-600')}>{formatDate(o.createdAt)}</td>
                  <td className={cn(td, 'text-right tabular-nums')}>{o._count.items}</td>
                  <td className={cn(td, 'text-right font-medium tabular-nums')}>{formatPrice(o.totalAmount)}</td>
                  <td className={td}><OrderStatusBadge status={o.status} /></td>
                  <td className={td}><ChevronRight className="ml-auto size-4 text-stone-400" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col items-center justify-between gap-3 border-t border-stone-200 px-4 py-3 sm:flex-row">
          <p className="text-sm text-stone-500">{meta.total} orders</p>
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={(page) => setParams((p) => ({ ...p, page }))} />
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Orders" description="Track orders and update their fulfilment status." />

      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {TABS.map((tab) => {
          const active = params.status === tab.value;
          return (
            <button
              key={tab.label}
              type="button"
              aria-pressed={active}
              onClick={() => setParams((p) => ({ ...p, status: tab.value, page: 1 }))}
              className={cn(
                'shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors',
                active ? 'bg-stone-900 text-white' : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:text-stone-900',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mb-4">
        <SearchInput placeholder="Search by name, email or order number…" value={params.search} onSearch={handleSearch} />
      </div>

      {content}
    </>
  );
}