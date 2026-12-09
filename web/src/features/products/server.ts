import { cache } from 'react';
import { notFound } from 'next/navigation';
import { ApiError } from '@/lib/api-client';
import { fetchProductBySlug } from './api';

// React cache(): generateMetadata and the page both call this,
// but only ONE request is made per page render
export const getProductOrNotFound = cache(async (slug: string) => {
  try {
    return await fetchProductBySlug(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
});