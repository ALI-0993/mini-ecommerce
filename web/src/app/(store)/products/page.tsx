import type { Metadata } from 'next';
import { Suspense } from 'react';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { parseFilters } from '@/features/products/filters';
import { categoriesQuery, productListQuery } from '@/features/products/queries';
import { ProductListing } from '@/features/products/components/product-listing';
import { ProductGridSkeleton } from '@/features/products/components/product-grid';
import { Container } from '@/components/ui/container';

export const metadata: Metadata = {
  title: 'Shop all products',
  description: 'Browse audio, wearables, home goods, bags and accessories. Filter by category and price.',
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ProductsPage({ searchParams }: Props) {
  const params = await searchParams;
  const filters = parseFilters((key) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  });

  // Prefetch on the server → the first paint already has products (no spinner, SEO-friendly).
  // dehydrate() serializes the cache; HydrationBoundary loads it into the client's QueryClient.
  const queryClient = getQueryClient();
  await Promise.all([
    queryClient.prefetchQuery(productListQuery(filters)),
    queryClient.prefetchQuery(categoriesQuery()),
  ]);

  return (
    <Container className="py-10 sm:py-14">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense fallback={<ProductGridSkeleton />}>
          <ProductListing />
        </Suspense>
      </HydrationBoundary>
    </Container>
  );
}