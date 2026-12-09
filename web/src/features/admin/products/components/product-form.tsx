'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFieldArray, useForm, useWatch, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImageOff, Plus, Star, X } from 'lucide-react';
import { toast } from 'sonner';
import type { Category, Product } from '@/types/api';
import { createProduct, updateProduct } from '../api';
import { emptyProductForm, productFormSchema, toFormValues, toPayload, type ProductFormValues } from '../schema';
import { adminKeys } from '../../keys';
import { categoriesQuery, productKeys } from '@/features/products/queries';
import { ApiError } from '@/lib/api-client';
import { Button, buttonStyles } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/error-state';
import { Input, Select, Textarea } from '@/components/ui/form-field';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

export function ProductFormSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Skeleton className="h-[520px] rounded-2xl" />
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}

// Wait for categories BEFORE mounting the form: a <select> registered before its
// options exist would lose its default value in edit mode
export function ProductForm({ product }: { product?: Product }) {
  const categories = useQuery(categoriesQuery());
  if (categories.isPending) return <ProductFormSkeleton />;
  if (categories.isError) return <ErrorState message={categories.error.message} onRetry={() => categories.refetch()} />;
  return <ProductFormInner product={product} categories={categories.data} />;
}

function Card({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6">
      <div>
        <h2 className="font-semibold text-stone-900">{title}</h2>
        {description && <p className="mt-1 text-sm text-stone-500">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function ProductFormInner({ product, categories }: { product?: Product; categories: Category[] }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = Boolean(product);

  const { register, control, handleSubmit, setError, formState: { errors } } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: product ? toFormValues(product) : emptyProductForm,
  });

  const save = useMutation({
    mutationFn: (values: ProductFormValues) =>
      product ? updateProduct(product.id, toPayload(values)) : createProduct(toPayload(values)),
    onSuccess: (saved) => {
      queryClient.setQueryData(adminKeys.product(saved.id), saved);
      queryClient.invalidateQueries({ queryKey: adminKeys.products() });
      queryClient.invalidateQueries({ queryKey: productKeys.all }); // storefront shows the change too
      toast.success(isEdit ? 'Product updated' : 'Product created');
      router.push('/admin/products');
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        if (error.status === 409) {
          setError('slug', { message: 'This slug is already used by another product' });
          return;
        }
        if (error.code === 'VALIDATION_ERROR' && Array.isArray(error.details)) {
          for (const d of error.details as { path: string; message: string }[]) {
            const field = d.path.split('.')[0];
            if (field in productFormSchema.shape) setError(field as keyof ProductFormValues, { message: d.message });
          }
          return;
        }
      }
      toast.error(error.message);
    },
  });

  return (
    <form onSubmit={handleSubmit((values) => save.mutate(values))} noValidate className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
      <div className="space-y-6">
        <Card title="Details">
          <Input label="Name" {...register('name')} error={errors.name?.message} />
          <Input
            label="Slug"
            placeholder="e.g. aurora-wireless-headphones"
            hint={isEdit ? 'Used in the product URL. Leave empty to keep the current slug.' : 'Used in the product URL. Leave empty to generate it from the name.'}
            {...register('slug')}
            error={errors.slug?.message}
          />
          <Textarea label="Description" rows={6} {...register('description')} error={errors.description?.message} />
        </Card>

        <Card title="Pricing & inventory">
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Price (₹)" inputMode="decimal" placeholder="1499" {...register('price')} error={errors.price?.message} />
            <Input label="Stock" inputMode="numeric" placeholder="0" {...register('stock')} error={errors.stock?.message} />
          </div>
        </Card>

        <Card title="Images" description="Paste image URLs (e.g. from Unsplash or picsum.photos). The first image is the main product image.">
          <ImageFields control={control} register={register} errors={errors} />
        </Card>
      </div>

      <div className="space-y-6 lg:sticky lg:top-6">
        <Card title="Organisation">
          <Select label="Status" {...register('status')}>
            <option value="ACTIVE">Active: visible in store</option>
            <option value="INACTIVE">Inactive: hidden from store</option>
          </Select>
          <Select label="Category" {...register('categoryId')} error={errors.categoryId?.message}>
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        </Card>

        <div className="flex flex-col gap-3">
          <Button type="submit" variant="brand" size="lg" fullWidth loading={save.isPending}>
            {isEdit ? 'Save changes' : 'Create product'}
          </Button>
          <Link href="/admin/products" className={buttonStyles({ variant: 'secondary', size: 'lg', fullWidth: true })}>
            Cancel
          </Link>
        </div>
      </div>
    </form>
  );
}

type ImageFieldsProps = {
  control: Control<ProductFormValues>;
  register: UseFormRegister<ProductFormValues>;
  errors: FieldErrors<ProductFormValues>;
};

function ImageFields({ control, register, errors }: ImageFieldsProps) {
  const { fields, append, remove, move } = useFieldArray({ control, name: 'images' });
  const images = useWatch({ control, name: 'images' }); // live values → live preview
  const listError = errors.images?.root?.message ?? errors.images?.message;

  return (
    <div className="space-y-4">
      <ul className="space-y-4">
        {fields.map((field, index) => (
          <li key={field.id} className="flex items-start gap-3">
            <ImagePreview url={images?.[index]?.url} />
            <div className="min-w-0 flex-1 space-y-2">
              {index === 0 && <Badge tone="brand">Main image</Badge>}
              <Input
                aria-label={`Image ${index + 1} URL`}
                placeholder="https://images.unsplash.com/…"
                {...register(`images.${index}.url`)}
                error={errors.images?.[index]?.url?.message}
              />
            </div>
            <div className="flex gap-1">
              {index > 0 && (
                <Button variant="ghost" size="icon" aria-label={`Make image ${index + 1} the main image`} onClick={() => move(index, 0)}>
                  <Star className="size-4" />
                </Button>
              )}
              <Button variant="ghost" size="icon" aria-label={`Remove image ${index + 1}`} onClick={() => remove(index)} disabled={fields.length === 1}>
                <X className="size-4" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {listError && <p className="text-sm text-red-600">{listError}</p>}
      <Button variant="secondary" size="sm" onClick={() => append({ url: '' })} disabled={fields.length >= 8}>
        <Plus className="size-4" />
        Add image
      </Button>
    </div>
  );
}

function ImagePreview({ url }: { url?: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const looksValid = !!url && /^https?:\/\/.+/.test(url);
  const show = looksValid && failedUrl !== url;

  return (
    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
      {show ? (
        // Plain <img>: admins can paste any host, and onError lets us show a fallback
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="Preview" className="size-full object-cover" onError={() => setFailedUrl(url)} />
      ) : (
        <ImageOff className="size-5 text-stone-300" aria-label={looksValid ? 'Image failed to load' : 'No image'} />
      )}
    </div>
  );
}