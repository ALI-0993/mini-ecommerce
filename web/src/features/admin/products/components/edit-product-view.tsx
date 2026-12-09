'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { PackageX } from 'lucide-react';
import { adminProductQuery } from '../api';
import { ProductForm, ProductFormSkeleton } from './product-form';
import { ApiError } from '@/lib/api-client';
import { buttonStyles } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';

export function EditProductView({ id }: { id: string }) {
  const product = useQuery(adminProductQuery(id));

  if (product.isPending) return <ProductFormSkeleton />;

  if (product.isError) {
    const notFound = product.error instanceof ApiError && (product.error.status === 404 || product.error.status === 400);
    return notFound ? (
      <EmptyState
        icon={<PackageX className="size-6" />}
        title="Product not found"
        description="It may have been deleted."
        action={<Link href="/admin/products" className={buttonStyles({ variant: 'secondary' })}>Back to products</Link>}
      />
    ) : (
      <ErrorState message={product.error.message} onRetry={() => product.refetch()} />
    );
  }

  return <ProductForm product={product.data} />;
}