import type { Metadata } from 'next';
import { Container } from '@/components/ui/container';
import { CartView } from '@/features/cart/components/cart-view';

export const metadata: Metadata = { title: 'Your cart', robots: { index: false } };

export default function CartPage() {
  return (
    <Container className="py-10 sm:py-14">
      <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Your cart</h1>
      <div className="mt-8">
        <CartView />
      </div>
    </Container>
  );
}