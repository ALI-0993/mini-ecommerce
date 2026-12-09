import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../errors/app-error';
import { slugify } from '../../utils/slugify';
import type { AdminListQuery, CreateProductInput, SORT_OPTIONS, UpdateProductInput } from './product.schema';

type ListQuery = Omit<AdminListQuery, 'status'> & { status?: AdminListQuery['status'] };

// id as tie-breaker → stable ordering, so items never repeat/skip across pages
const ORDER_BY: Record<(typeof SORT_OPTIONS)[number], Prisma.ProductOrderByWithRelationInput[]> = {
  newest: [{ createdAt: 'desc' }, { id: 'asc' }],
  price_asc: [{ price: 'asc' }, { id: 'asc' }],
  price_desc: [{ price: 'desc' }, { id: 'asc' }],
  name_asc: [{ name: 'asc' }, { id: 'asc' }],
};

const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
} satisfies Prisma.ProductInclude;

function buildWhere(q: ListQuery, onlyActive: boolean): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = {};
  if (onlyActive) where.status = 'ACTIVE';
  else if (q.status) where.status = q.status;
  if (q.search) where.name = { contains: q.search, mode: 'insensitive' };
  if (q.category) where.category = { slug: q.category };
  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    where.price = { gte: q.minPrice, lte: q.maxPrice };
  }
  return where;
}

export async function listProducts(q: ListQuery, { onlyActive }: { onlyActive: boolean }) {
  const where = buildWhere(q, onlyActive);
  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: ORDER_BY[q.sort],
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    }),
    prisma.product.count({ where }),
  ]);
  return {
    items,
    meta: { page: q.page, limit: q.limit, total, totalPages: Math.max(1, Math.ceil(total / q.limit)) },
  };
}

export async function getActiveBySlug(slug: string) {
  const product = await prisma.product.findFirst({ where: { slug, status: 'ACTIVE' }, include: productInclude });
  if (!product) throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
  return product;
}

export async function getById(id: string) {
  const product = await prisma.product.findUnique({ where: { id }, include: productInclude });
  if (!product) throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
  return product;
}

async function assertCategoryExists(categoryId: string) {
  const exists = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
  if (!exists) throw new AppError(400, 'INVALID_CATEGORY', 'Category does not exist');
}

async function generateUniqueSlug(name: string) {
  const base = slugify(name) || 'product';
  // One query for every slug sharing the prefix, then pick the first free one in memory
  const taken = new Set(
    (await prisma.product.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } })).map((p) => p.slug),
  );
  let slug = base;
  let n = 2;
  while (taken.has(slug)) slug = `${base}-${n++}`;
  return slug;
}

export async function createProduct(data: CreateProductInput) {
  await assertCategoryExists(data.categoryId);
  const slug = data.slug ?? (await generateUniqueSlug(data.name));
  // If two requests race for the same slug, the unique index throws P2002 → 409
  return prisma.product.create({ data: { ...data, slug }, include: productInclude });
}

export async function updateProduct(id: string, data: UpdateProductInput) {
  if (data.categoryId) await assertCategoryExists(data.categoryId);
  // Slug is not regenerated on rename → existing product URLs stay valid
  return prisma.product.update({ where: { id }, data, include: productInclude }); // P2025 → 404
}

export async function deleteProduct(id: string) {
  // OrderItem.productId is SetNull and orders keep name/price snapshots, so history survives
  await prisma.product.delete({ where: { id } });
  return { id };
}