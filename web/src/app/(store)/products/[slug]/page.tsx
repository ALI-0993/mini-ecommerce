import type { Metadata } from 'next';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { getProductOrNotFound } from '@/features/products/server';
import { productDetailQuery } from '@/features/products/queries';
import { ProductDetail } from '@/features/products/components/product-detail';
import { Container } from '@/components/ui/container';

type Props = { params: Promise<{ slug: string }> };

// Runs on the server → <title>, description and Open Graph tags are in the initial HTML
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductOrNotFound(slug);
  const description =
    product.description.length > 155 ? `${product.description.slice(0, 152)}…` : product.description;

  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      type: 'website',
      images: product.images.slice(0, 1).map((url) => ({ url, width: 800, height: 800, alt: product.name })),
    },
    twitter: { card: 'summary_large_image', title: product.name, description, images: product.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductOrNotFound(slug); // deduped with generateMetadata by cache()

  // Seed TanStack Query's cache with the server-fetched product → client renders instantly
  const queryClient = getQueryClient();
  queryClient.setQueryData(productDetailQuery(slug).queryKey, product);

  // Structured data: lets search engines show price and availability in results
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images,
    sku: product.id,
    category: product.category.name,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: (product.price / 100).toFixed(2),
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <Container className="py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <HydrationBoundary state={dehydrate(queryClient)}>
        <ProductDetail slug={slug} />
      </HydrationBoundary>
    </Container>
  );
}