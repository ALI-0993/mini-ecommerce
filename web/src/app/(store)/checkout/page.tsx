import type { Metadata } from 'next';
import { Container } from '@/components/ui/container';
import { CheckoutView } from '@/features/checkout/components/checkout-view';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };

export default function CheckoutPage() {
  return (
    <Container className="py-10 sm:py-14">
      <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Checkout</h1>
      <div className="mt-8">
        <CheckoutView />
      </div>
    </Container>
  );
}