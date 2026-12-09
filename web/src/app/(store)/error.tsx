'use client';

import { Container } from '@/components/ui/container';
import { ErrorState } from '@/components/ui/error-state';

export default function StoreError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container className="py-20">
      <ErrorState title="We couldn't load this page" message="Please check your connection and try again." onRetry={reset} />
    </Container>
  );
}