import type { Metadata } from 'next';
import { AdminOrdersView } from '@/features/admin/orders/components/admin-orders-view';

export const metadata: Metadata = { title: 'Orders' };

export default function AdminOrdersPage() {
  return <AdminOrdersView />;
}