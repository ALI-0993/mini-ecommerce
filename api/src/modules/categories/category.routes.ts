import { Router } from 'express';
import { prisma } from '../../lib/prisma';
import { sendSuccess } from '../../utils/response';

export const categoryRoutes = Router();

// Read-only; categories come from the seed (assignment says no CRUD needed)
categoryRoutes.get('/', async (_req, res) => {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      slug: true,
      _count: { select: { products: { where: { status: 'ACTIVE' } } } },
    },
  });
  sendSuccess(res, categories);
});