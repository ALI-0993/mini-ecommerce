import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const API = `http://localhost:${process.env.PORT ?? 4000}/api`;
const BUYERS = 10;

async function main() {
  const product = await prisma.product.update({
    where: { slug: 'echo-mini-bluetooth-speaker' },
    data: { stock: 1, status: 'ACTIVE' },
  });
  console.log(`Stock of "${product.name}" set to 1. Sending ${BUYERS} simultaneous orders...`);

  const statuses = await Promise.all(
    Array.from({ length: BUYERS }, (_, i) =>
      fetch(`${API}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: `Buyer ${i + 1}`,
          customerEmail: `buyer${i + 1}@test.com`,
          address: '12 Lake Palace Road',
          city: 'Udaipur',
          state: 'Rajasthan',
          postalCode: '313001',
          items: [{ productId: product.id, quantity: 1 }],
        }),
      }).then((r) => r.status),
    ),
  );

  const succeeded = statuses.filter((s) => s === 201).length;
  const rejected = statuses.filter((s) => s === 409).length;
  const { stock } = await prisma.product.findUniqueOrThrow({ where: { id: product.id }, select: { stock: true } });

  console.log({ statuses, succeeded, rejected, finalStock: stock });
  const pass = succeeded === 1 && stock === 0;
  console.log(pass ? 'PASS: exactly one order succeeded, no overselling' : 'FAIL');
  if (!pass) process.exitCode = 1;
}

main().finally(() => prisma.$disconnect());