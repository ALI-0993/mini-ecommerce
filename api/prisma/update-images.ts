import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { UNSPLASH_PHOTOS, unsplash } from './product-images';

// Updates product images in place (orders/products are left untouched otherwise).
const prisma = new PrismaClient();

async function main() {
  let updated = 0;
  for (const [slug, id] of Object.entries(UNSPLASH_PHOTOS)) {
    const { count } = await prisma.product.updateMany({ where: { slug }, data: { images: [unsplash(id)] } });
    updated += count;
    if (!count) console.warn(`No product with slug "${slug}"`);
  }
  console.log(`Updated images on ${updated} products`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
