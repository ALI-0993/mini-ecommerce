import { cn } from '@/lib/cn';
import type { Product } from '@/types/api';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductCard } from './product-card';

const gridClass = 'grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 xl:grid-cols-4';

export function ProductGrid({ products, className }: { products: Product[]; className?: string }) {
  return (
    <ul className={cn(gridClass, className)}>
      {products.map((product) => (
        <li key={product.id} className="motion-reveal">
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className={gridClass} aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <Skeleton className="aspect-square w-full rounded-2xl" />
          <Skeleton className="mt-3 h-3 w-1/3" />
          <Skeleton className="mt-2 h-4 w-3/4" />
          <Skeleton className="mt-2 h-4 w-1/4" />
        </li>
      ))}
    </ul>
  );
}