import { apiRequest } from '@/lib/api-client';
import type { Category } from '@/types/api';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default async function SetupCheckPage() {
  const { data: categories } = await apiRequest<Category[]>('/categories', { revalidate: 0 });

  return (
    <Container className="py-16">
      <h1 className="font-display text-4xl">Nook is connected</h1>
      <p className="mt-2 text-stone-600">Categories loaded from the API on the server:</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((c) => (
          <Badge key={c.id} tone="brand">
            {c.name} ({c._count?.products ?? 0})
          </Badge>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button>Primary</Button>
        <Button variant="brand">Brand</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button loading>Loading</Button>
      </div>
    </Container>
  );
}