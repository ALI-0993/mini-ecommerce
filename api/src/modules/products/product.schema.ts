import { z } from 'zod';

export const SORT_OPTIONS = ['newest', 'price_asc', 'price_desc', 'name_asc'] as const;
const STATUS = ['ACTIVE', 'INACTIVE'] as const;

const baseListQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(100).optional(), // category slug
  minPrice: z.coerce.number().int().min(0).optional(), // paise
  maxPrice: z.coerce.number().int().min(0).optional(), // paise
  sort: z.enum(SORT_OPTIONS).default('newest'),
});

const priceRangeValid = (q: { minPrice?: number; maxPrice?: number }) =>
  q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice;
const priceRangeError = { message: 'minPrice must be less than or equal to maxPrice', path: ['minPrice'] };

export const publicListQuerySchema = baseListQuery.refine(priceRangeValid, priceRangeError);
export const adminListQuerySchema = baseListQuery
  .extend({ status: z.enum(STATUS).optional() })
  .refine(priceRangeValid, priceRangeError);

export const slugParamSchema = z.object({ slug: z.string().trim().min(1).max(160) });
export const idParamSchema = z.object({ id: z.string().uuid('Invalid id') });

const productFields = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(140)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug can only contain lowercase letters, numbers and hyphens')
    .optional(),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(5000),
  price: z.number().int().min(0), // paise
  stock: z.number().int().min(0),
  images: z.array(z.string().trim().url('Each image must be a valid URL')).min(1, 'Add at least one image').max(8),
  categoryId: z.string().uuid('Select a category'),
  status: z.enum(STATUS),
});

export const createProductSchema = productFields;
export const updateProductSchema = productFields.partial();

export type PublicListQuery = z.infer<typeof publicListQuerySchema>;
export type AdminListQuery = z.infer<typeof adminListQuerySchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;