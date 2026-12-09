import type { Metadata } from 'next';
import { OrderDetailView } from '@/features/admin/orders/components/order-detail-view';

export const metadata: Metadata = { title: 'Order details' };

type Props = { params: Promise<{ id: string }> };

export default async function AdminOrderPage({ params }: Props) {
  const { id } = await params;
  return <OrderDetailView id={id} />;
}