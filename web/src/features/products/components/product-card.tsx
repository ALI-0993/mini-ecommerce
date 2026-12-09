import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/types/api';
import { formatPrice } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/cn';

export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock === 0;
  const lowStock = !soldOut && product.stock <= 5;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-4"
    >
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-stone-100">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 640px) 33vw, 50vw"
          className={cn('object-cover transition-transform duration-500 group-hover:scale-105', soldOut && 'opacity-60 grayscale')}
        />
        {soldOut && <Badge className="absolute left-3 top-3 bg-white/90">Sold out</Badge>}
        {lowStock && <Badge tone="warning" className="absolute left-3 top-3">Only {product.stock} left</Badge>}
      </div>
      <div className="mt-3 space-y-1">
        <p className="text-xs font-medium uppercase tracking-wider text-stone-500">{product.category.name}</p>
        <h3 className="line-clamp-1 font-medium text-stone-900 transition-colors group-hover:text-brand-700">{product.name}</h3>
        <p className="text-sm font-semibold text-stone-900">{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}