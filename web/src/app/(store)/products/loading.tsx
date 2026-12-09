import { Container } from '@/components/ui/container';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductGridSkeleton } from '@/features/products/components/product-grid';

export default function ProductsLoading() {
  return (
    <Container className="py-10 sm:py-14">
      <Skeleton className="h-12 w-56" />
      <div className="mt-8 lg:grid lg:grid-cols-[220px_1fr] lg:gap-12">
        <div className="hidden space-y-2 lg:block">
          {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-9 w-full" />)}
        </div>
        <div>
          <Skeleton className="h-11 w-full rounded-full" />
          <div className="mt-11">
            <ProductGridSkeleton />
          </div>
        </div>
      </div>
    </Container>
  );
}