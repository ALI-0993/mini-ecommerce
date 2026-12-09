import Link from 'next/link';
import { buttonStyles } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-700">404</p>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl">Page not found</h1>
      <p className="mt-3 max-w-md text-stone-600">The page you&apos;re looking for doesn&apos;t exist or has been moved.</p>
      <Link href="/" className={cn(buttonStyles({ variant: 'brand', size: 'lg' }), 'mt-8')}>
        Back to home
      </Link>
    </main>
  );
}