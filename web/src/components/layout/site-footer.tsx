import { Container } from '@/components/ui/container';

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-stone-200 bg-white">
      <Container className="flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-xl">Nook</p>
          <p className="mt-1 text-sm text-stone-500">Thoughtfully made everyday goods.</p>
        </div>
        <p className="text-sm text-stone-500">© {new Date().getFullYear()} Nook · Demo store, no real payments.</p>
      </Container>
    </footer>
  );
}