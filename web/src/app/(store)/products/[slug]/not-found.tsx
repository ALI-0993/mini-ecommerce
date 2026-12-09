import Link from 'next/link';
import { PackageX } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { EmptyState } from '@/components/ui/empty-state';
import { buttonStyles } from '@/components/ui/button';

export default function ProductNotFound() {
  return (
    <Container className="py-20">
      <EmptyState
        icon={<PackageX className="size-6" />}
        title="Product not found"
        description="This product doesn't exist or is no longer available."
        action={<Link href="/products" className={buttonStyles({ variant: 'brand' })}>Browse products</Link>}
      />
    </Container>
  );
}