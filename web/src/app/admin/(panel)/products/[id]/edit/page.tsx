import type { Metadata } from 'next';
import { PageHeader } from '@/features/admin/components/page-header';
import { EditProductView } from '@/features/admin/products/components/edit-product-view';

export const metadata: Metadata = { title: 'Edit product' };

type Props = { params: Promise<{ id: string }> };

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;
  return (
    <>
      <PageHeader title="Edit product" back={{ href: '/admin/products', label: 'Products' }} />
      <EditProductView id={id} />
    </>
  );
}