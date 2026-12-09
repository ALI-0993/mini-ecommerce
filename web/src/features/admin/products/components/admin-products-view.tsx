'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PackagePlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { Product, ProductStatus } from '@/types/api';
import { adminProductsQuery, deleteProduct } from '../api';
import { adminKeys, type AdminProductParams } from '../../keys';
import { productKeys } from '@/features/products/queries';
import { SearchInput } from '@/features/products/components/search-input';
import { PageHeader } from '../../components/page-header';
import { TableSkeleton, tableWrap, td, th } from '../../components/table';
import { Badge } from '@/components/ui/badge';
import { Button, buttonStyles } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Pagination } from '@/components/ui/pagination';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';

export function AdminProductsView() {
  const queryClient = useQueryClient();
  const [params, setParams] = useState<AdminProductParams>({ page: 1 });
  const [toDelete, setToDelete] = useState<Product | null>(null);

  const products = useQuery({ ...adminProductsQuery(params), placeholderData: keepPreviousData });

  const handleSearch = useCallback((search?: string) => setParams((p) => ({ ...p, search, page: 1 })), []);

  const remove = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      // Invalidate admin AND storefront caches: the product must disappear everywhere
      queryClient.invalidateQueries({ queryKey: adminKeys.products() });
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      toast.success(`“${toDelete?.name}” deleted`);
      setToDelete(null);
    },
    onError: (error) => toast.error(error.message),
  });

  let content;
  if (products.isPending) {
    content = <TableSkeleton />;
  } else if (products.isError) {
    content = <ErrorState title="Couldn't load products" message={products.error.message} onRetry={() => products.refetch()} />;
  } else if (products.data.items.length === 0) {
    const filtered = Boolean(params.search || params.status);
    content = (
      <EmptyState
        icon={<PackagePlus className="size-6" />}
        title={filtered ? 'No products match' : 'No products yet'}
        description={filtered ? 'Try a different search or status.' : 'Add your first product to start selling.'}
        action={!filtered && <Link href="/admin/products/new" className={buttonStyles({ variant: 'brand' })}>Add product</Link>}
      />
    );
  } else {
    const { items, meta } = products.data;
    content = (
      <div className={tableWrap}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-stone-200 bg-stone-50/80">
              <tr>
                <th className={th}>Product</th>
                <th className={th}>Category</th>
                <th className={cn(th, 'text-right')}>Price</th>
                <th className={cn(th, 'text-right')}>Stock</th>
                <th className={th}>Status</th>
                <th className={th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className={cn('divide-y divide-stone-100 transition-opacity', products.isPlaceholderData && 'opacity-50')}>
              {items.map((p) => (
                <tr key={p.id} className="hover:bg-stone-50/60">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.images[0]} alt="" className="size-11 shrink-0 rounded-lg bg-stone-100 object-cover" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-stone-900">{p.name}</p>
                        <p className="truncate text-xs text-stone-500">/{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className={cn(td, 'text-stone-600')}>{p.category.name}</td>
                  <td className={cn(td, 'text-right font-medium tabular-nums')}>{formatPrice(p.price)}</td>
                  <td className={cn(td, 'text-right tabular-nums')}>
                    <span className={cn(p.stock === 0 ? 'font-medium text-red-600' : p.stock <= 5 ? 'font-medium text-amber-700' : 'text-stone-700')}>
                      {p.stock}
                    </span>
                  </td>
                  <td className={td}>
                    <Badge tone={p.status === 'ACTIVE' ? 'success' : 'neutral'}>{p.status === 'ACTIVE' ? 'Active' : 'Inactive'}</Badge>
                  </td>
                  <td className={td}>
                    <div className="flex justify-end gap-1">
                      <Link href={`/admin/products/${p.id}/edit`} aria-label={`Edit ${p.name}`} className={buttonStyles({ variant: 'ghost', size: 'icon' })}>
                        <Pencil className="size-4" />
                      </Link>
                      <Button variant="ghost" size="icon" aria-label={`Delete ${p.name}`} className="hover:text-red-600" onClick={() => setToDelete(p)}>
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col items-center justify-between gap-3 border-t border-stone-200 px-4 py-3 sm:flex-row">
          <p className="text-sm text-stone-500">{meta.total} products</p>
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={(page) => setParams((p) => ({ ...p, page }))} />
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Products"
        description="Manage your catalogue, pricing and stock."
        actions={
          <Link href="/admin/products/new" className={buttonStyles({ variant: 'brand' })}>
            <Plus className="size-4" />
            Add product
          </Link>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <SearchInput value={params.search} onSearch={handleSearch} />
        <select
          aria-label="Filter by status"
          value={params.status ?? ''}
          onChange={(e) => setParams((p) => ({ ...p, status: (e.target.value || undefined) as ProductStatus | undefined, page: 1 }))}
          className="h-11 cursor-pointer rounded-full border border-stone-300 bg-white px-4 text-sm focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      {content}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this product?"
        description={
          <>
            <strong>{toDelete?.name}</strong> will be permanently removed. Past orders keep their details. To hide it from
            the store instead, set its status to Inactive.
          </>
        }
        confirmLabel="Delete product"
        loading={remove.isPending}
        onConfirm={() => toDelete && remove.mutate(toDelete.id)}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}