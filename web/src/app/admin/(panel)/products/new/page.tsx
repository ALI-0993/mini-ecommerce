import type { Metadata } from 'next';
import { PageHeader } from '@/features/admin/components/page-header';
import { ProductForm } from '@/features/admin/products/components/product-form';

export const metadata: Metadata = { title: 'New product' };

export default function NewProductPage() {
  return (
    <>
      <PageHeader title="New product" back={{ href: '/admin/products', label: 'Products' }} />
      <ProductForm />
    </>
  );
}