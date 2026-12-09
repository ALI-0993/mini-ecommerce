import type { OrderStatus, Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../errors/app-error';
import { ALLOWED_TRANSITIONS, canTransition } from './order-status';
import type { CreateOrderInput, ListOrdersQuery } from './order.schema';

// Neon is remote; give interactive transactions room for network latency
const TX_OPTIONS = { maxWait: 5000, timeout: 15000 };

export async function createOrder(input: CreateOrderInput) {
  const { items: requestedItems, ...customer } = input;

  // 1. Merge duplicate lines, then sort by id so every transaction locks rows
  //    in the same order → prevents deadlocks between multi-item orders
  const qtyById = new Map<string, number>();
  for (const { productId, quantity } of requestedItems) {
    qtyById.set(productId, (qtyById.get(productId) ?? 0) + quantity);
  }
  const lines = [...qtyById]
    .map(([productId, quantity]) => ({ productId, quantity }))
    .sort((a, b) => (a.productId < b.productId ? -1 : 1));

  return prisma.$transaction(async (tx) => {
    // 2. Load products. Prices ALWAYS come from the DB, never from the client.
    const products = await tx.product.findMany({
      where: { id: { in: lines.map((l) => l.productId) } },
      select: { id: true, name: true, price: true, status: true },
    });
    const byId = new Map(products.map((p) => [p.id, p]));

    const unavailable = lines.filter((l) => byId.get(l.productId)?.status !== 'ACTIVE');
    if (unavailable.length) {
      throw new AppError(409, 'PRODUCT_UNAVAILABLE', 'Some products are no longer available', unavailable);
    }

    // 3. Atomic conditional decrement. The stock check and the update are ONE statement.
    //    Postgres row-locks the row; a concurrent transaction waits, then re-checks
    //    `stock >= qty` against the committed value → it updates 0 rows instead of overselling.
    const insufficient: { productId: string; name: string; requested: number }[] = [];
    for (const line of lines) {
      const { count } = await tx.product.updateMany({
        where: { id: line.productId, status: 'ACTIVE', stock: { gte: line.quantity } },
        data: { stock: { decrement: line.quantity } },
      });
      if (count === 0) {
        insufficient.push({ productId: line.productId, name: byId.get(line.productId)!.name, requested: line.quantity });
      }
    }

    if (insufficient.length) {
      const current = await tx.product.findMany({
        where: { id: { in: insufficient.map((i) => i.productId) } },
        select: { id: true, stock: true },
      });
      const stockById = new Map(current.map((p) => [p.id, p.stock]));
      // Throwing rolls back the whole transaction, including decrements already made
      throw new AppError(
        409,
        'INSUFFICIENT_STOCK',
        'Not enough stock for some items in your cart',
        insufficient.map((i) => ({ ...i, available: stockById.get(i.productId) ?? 0 })),
      );
    }

    // 4. Create order with snapshots of name and price
    const items = lines.map((line) => {
      const product = byId.get(line.productId)!;
      return {
        productId: product.id,
        productName: product.name,
        unitPrice: product.price,
        quantity: line.quantity,
        lineTotal: product.price * line.quantity,
      };
    });
    const totalAmount = items.reduce((sum, i) => sum + i.lineTotal, 0);

    return tx.order.create({
      data: { ...customer, totalAmount, items: { create: items } },
      include: { items: true },
    });
  }, TX_OPTIONS);
}

const maskEmail = (email: string) => {
  const [user, domain] = email.split('@');
  return `${user.slice(0, 2)}${'*'.repeat(Math.max(1, user.length - 2))}@${domain}`;
};

// Public: limited fields only, looked up by unguessable UUID
export async function getConfirmation(id: string) {
  const order = await prisma.order.findUnique({
    where: { id },
    select: {
      id: true,
      orderNumber: true,
      customerName: true,
      customerEmail: true,
      city: true,
      status: true,
      totalAmount: true,
      createdAt: true,
      items: { select: { id: true, productName: true, unitPrice: true, quantity: true, lineTotal: true } },
    },
  });
  if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  return { ...order, customerEmail: maskEmail(order.customerEmail) };
}

export async function listOrders(q: ListOrdersQuery) {
  const where: Prisma.OrderWhereInput = {};
  if (q.status) where.status = q.status;
  if (q.search) {
    const or: Prisma.OrderWhereInput[] = [
      { customerName: { contains: q.search, mode: 'insensitive' } },
      { customerEmail: { contains: q.search, mode: 'insensitive' } },
    ];
    if (/^\d{1,9}$/.test(q.search)) or.push({ orderNumber: Number(q.search) });
    where.OR = or;
  }

  const [items, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: (q.page - 1) * q.limit,
      take: q.limit,
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        customerEmail: true,
        status: true,
        totalAmount: true,
        createdAt: true,
        _count: { select: { items: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);
  return {
    items,
    meta: { page: q.page, limit: q.limit, total, totalPages: Math.max(1, Math.ceil(total / q.limit)) },
  };
}

const withTransitions = <T extends { status: OrderStatus }>(order: T) => ({
  ...order,
  allowedTransitions: ALLOWED_TRANSITIONS[order.status],
});

export async function getOrderById(id: string) {
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  return withTransitions(order);
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
    if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');

    if (!canTransition(order.status, status)) {
      throw new AppError(422, 'INVALID_STATUS_TRANSITION', `Cannot change status from ${order.status} to ${status}`);
    }

    // Conditional update: if another admin changed the status meanwhile, 0 rows match
    const { count } = await tx.order.updateMany({ where: { id, status: order.status }, data: { status } });
    if (count === 0) {
      throw new AppError(409, 'ORDER_CONFLICT', 'Order was updated by someone else. Refresh and try again.');
    }

    // Cancelling returns items to stock (same transaction → all or nothing)
    if (status === 'CANCELLED') {
      const restock = order.items
        .filter((i) => i.productId)
        .sort((a, b) => (a.productId! < b.productId! ? -1 : 1));
      for (const item of restock) {
        await tx.product.update({
          where: { id: item.productId! },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    const updated = await tx.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
    return withTransitions(updated);
  }, TX_OPTIONS);
}