import { z } from 'zod';
import type { Product } from '@/types/api';
import type { ProductPayload } from './api';

// Price/stock are strings in the form (no NaN problems with empty inputs) and are converted on submit
export const productFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(140)
    .regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, 'Use lowercase letters, numbers and single hyphens'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(5000),
  price: z
    .string()
    .trim()
    .min(1, 'Enter a price')
    .regex(/^\d+(\.\d{1,2})?$/, 'Enter a valid amount, e.g. 1499 or 1499.50')
    .refine((v) => Number(v) <= 1_000_000, 'Maximum price is ₹10,00,000'),
  stock: z.string().trim().min(1, 'Enter stock quantity').regex(/^\d+$/, 'Stock must be a whole number'),
  categoryId: z.string().min(1, 'Select a category'),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  images: z
    .array(z.object({ url: z.string().trim().min(1, 'Enter an image URL').url('Enter a valid URL (https://…)') }))
    .min(1, 'Add at least one image')
    .max(8, 'Maximum 8 images'),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const emptyProductForm: ProductFormValues = {
  name: '',
  slug: '',
  description: '',
  price: '',
  stock: '',
  categoryId: '',
  status: 'ACTIVE',
  images: [{ url: '' }],
};

export const toFormValues = (p: Product): ProductFormValues => ({
  name: p.name,
  slug: p.slug,
  description: p.description,
  price: (p.price / 100).toString(),
  stock: String(p.stock),
  categoryId: p.categoryId,
  status: p.status,
  images: p.images.map((url) => ({ url })),
});

export const toPayload = (v: ProductFormValues): ProductPayload => ({
  name: v.name,
  slug: v.slug || undefined, // empty → server generates (create) or keeps the current one (edit)
  description: v.description,
  price: Math.round(Number(v.price) * 100), // rupees → paise
  stock: Number(v.stock),
  categoryId: v.categoryId,
  status: v.status,
  images: v.images.map((i) => i.url),
});