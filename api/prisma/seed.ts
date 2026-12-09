import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient, ProductStatus } from '@prisma/client';

import { UNSPLASH_PHOTOS, unsplash } from './product-images';

const prisma = new PrismaClient();

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

type SeedProduct = [name: string, priceRupees: number, stock: number, status?: ProductStatus];

const CATALOG: { name: string; description: string; products: SeedProduct[] }[] = [
  {
    name: 'Audio',
    description: 'Rich, balanced sound with deep bass and clear highs. Built for all-day comfort with long battery life and a clean, modern finish.',
    products: [
      ['Aurora Wireless Headphones', 7999, 25],
      ['Pulse True Wireless Earbuds', 3499, 40],
      ['Echo Mini Bluetooth Speaker', 2499, 1], // stock 1 → concurrency demo
      ['Studio Monitor Earphones', 1899, 0], // out-of-stock demo
    ],
  },
  {
    name: 'Wearables',
    description: 'Track what matters with a lightweight design, accurate sensors and a battery that keeps up with your week.',
    products: [
      ['Orbit Smartwatch', 9999, 15],
      ['Stride Fitness Band', 2999, 30],
      ['Lumen Smart Ring', 14999, 5],
      ['Classic Leather Watch Strap', 1299, 50],
    ],
  },
  {
    name: 'Home & Living',
    description: 'Thoughtfully designed essentials that bring warmth and calm to everyday spaces. Durable materials, timeless look.',
    products: [
      ['Nordic Ceramic Mug Set', 1499, 35],
      ['Halo Desk Lamp', 3299, 12],
      ['Linen Throw Blanket', 2799, 18],
      ['Aroma Diffuser', 1999, 22],
    ],
  },
  {
    name: 'Bags',
    description: 'Carry everything you need in style. Water-resistant fabric, smart compartments and comfortable straps.',
    products: [
      ['Transit Everyday Backpack', 4499, 20],
      ['Weekender Duffel Bag', 5999, 8],
      ['Minimal Laptop Sleeve', 1799, 30],
      ['Canvas Tote Bag', 899, 60],
    ],
  },
  {
    name: 'Accessories',
    description: 'Small details that make a big difference. Premium materials and a minimal design that goes with everything.',
    products: [
      ['Slim RFID Wallet', 1199, 45],
      ['Polarized Sunglasses', 2499, 25],
      ['MagSafe Phone Stand', 1599, 14],
      ['Travel Cable Organizer', 799, 40, ProductStatus.INACTIVE], // hidden from storefront
    ],
  },
];

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set');

  // Clear in FK-safe order so the seed can be re-run
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, name: 'Store Admin', passwordHash },
  });

  let index = 0;
  for (const cat of CATALOG) {
    const category = await prisma.category.create({
      data: { name: cat.name, slug: slugify(cat.name) },
    });

    for (const [name, priceRupees, stock, status = ProductStatus.ACTIVE] of cat.products) {
      const slug = slugify(name);
      await prisma.product.create({
        data: {
          name,
          slug,
          description: cat.description,
          price: priceRupees * 100,
          stock,
          status,
          categoryId: category.id,
          images: UNSPLASH_PHOTOS[slug]
            ? [unsplash(UNSPLASH_PHOTOS[slug])]
            : [1, 2, 3].map((n) => `https://picsum.photos/seed/${slug}-${n}/800/800`),
          createdAt: new Date(Date.now() - index++ * 60 * 60 * 1000), // staggered for "newest" sort
        },
      });
    }
  }

  console.log(`Seeded admin (${email}), ${CATALOG.length} categories, ${index} products`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());