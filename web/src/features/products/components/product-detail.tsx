'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { RotateCcw, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { toast } from 'sonner';
import type { Product } from '@/types/api';
import { productDetailQuery } from '../queries';
import { addToCart, MAX_QTY_PER_ITEM } from '@/features/cart/cart-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/error-state';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';

export function ProductDetail({ slug }: { slug: string }) {
  // Data was put in the cache on the server, so this renders immediately with no loading state
  const { data: product, isPending, isError, error, refetch } = useQuery(productDetailQuery(slug));

  if (isPending) return <Skeleton className="aspect-square w-full max-w-xl rounded-3xl" />;
  if (isError) return <ErrorState title="Couldn't load this product" message={error.message} onRetry={() => refetch()} />;

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-stone-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-stone-900">Home</Link></li>
          <li aria-hidden>/</li>
          <li><Link href={`/products?category=${product.category.slug}`} className="hover:text-stone-900">{product.category.name}</Link></li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="line-clamp-1 text-stone-900">{product.name}</li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <ImageGallery images={product.images} name={product.name} />

        <div className="motion-rise lg:py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">{product.category.name}</p>
          <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight text-stone-900 sm:text-5xl">{product.name}</h1>
          <p className="mt-4 text-2xl font-semibold text-stone-900">{formatPrice(product.price)}</p>
          <div className="mt-5">
            <StockStatus stock={product.stock} />
          </div>

          <AddToCart product={product} />

          <div className="mt-10 border-t border-stone-200 pt-8">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">Description</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-stone-700">{product.description}</p>
          </div>

          <ul className="mt-8 grid gap-3 text-sm text-stone-600 sm:grid-cols-3">
            {[
              { icon: Truck, text: 'Free delivery' },
              { icon: RotateCcw, text: '7-day returns' },
              { icon: ShieldCheck, text: 'Secure checkout' },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 ring-1 ring-stone-200">
                <Icon className="size-4 text-brand-700" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

function ImageGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="space-y-4">
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-stone-100">
        <Image
          src={images[active]}
          alt={`${name}, image ${active + 1} of ${images.length}`}
          fill
          loading="eager"
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 && (
        <ul className="grid grid-cols-4 gap-3">
          {images.map((src, i) => (
            <li key={`${i}-${src}`}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}`}
                aria-pressed={i === active}
                className={cn(
                  'relative block aspect-square w-full overflow-hidden rounded-xl bg-stone-100 ring-2 ring-offset-2 ring-offset-stone-50 transition',
                  i === active ? 'ring-stone-900' : 'ring-transparent hover:ring-stone-300',
                )}
              >
                <Image src={src} alt="" fill sizes="150px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StockStatus({ stock }: { stock: number }) {
  if (stock === 0) return <Badge tone="danger">Out of stock</Badge>;
  if (stock <= 5) return <Badge tone="warning">Only {stock} left, order soon</Badge>;
  return <Badge tone="success">In stock</Badge>;
}

function AddToCart({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const inCart = useAppSelector((s) => s.cart.items.find((i) => i.productId === product.id)?.quantity ?? 0);
  const [qty, setQty] = useState(1);

  const soldOut = product.stock === 0;
  const maxAddable = Math.max(0, Math.min(product.stock, MAX_QTY_PER_ITEM) - inCart);
  const quantity = Math.min(qty, Math.max(1, maxAddable));

  const handleAdd = () => {
    dispatch(
      addToCart({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.images[0],
        stock: product.stock,
        quantity,
      }),
    );
    toast.success(`${product.name} added to cart`, {
      action: { label: 'View cart', onClick: () => router.push('/cart') },
    });
    setQty(1);
  };

  return (
    <div className="mt-8 space-y-4">
      {!soldOut && maxAddable > 0 && (
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-stone-700">Quantity</span>
          <QuantityStepper value={quantity} max={maxAddable} onChange={setQty} />
        </div>
      )}
      <Button size="lg" variant="brand" fullWidth disabled={soldOut || maxAddable === 0} onClick={handleAdd}>
        <ShoppingBag className="size-4" />
        {soldOut ? 'Out of stock' : maxAddable === 0 ? 'Maximum quantity in cart' : 'Add to cart'}
      </Button>
      {inCart > 0 && (
        <p className="text-center text-sm text-stone-500">
          {inCart} already in your cart ·{' '}
          <Link href="/cart" className="font-medium text-brand-700 hover:underline">View cart</Link>
        </p>
      )}
    </div>
  );
}