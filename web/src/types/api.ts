export type ProductStatus = 'ACTIVE' | 'INACTIVE';
export type OrderStatus = 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export type PaginationMeta = { page: number; limit: number; total: number; totalPages: number };

export type Category = {
  id: string;
  name: string;
  slug: string;
  _count?: { products: number };
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number; // paise
  stock: number;
  images: string[];
  status: ProductStatus;
  categoryId: string;
  category: Pick<Category, 'id' | 'name' | 'slug'>;
  createdAt: string;
  updatedAt: string;
};

export type OrderItem = {
  id: string;
  productId: string | null;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type OrderSummary = {
  id: string;
  orderNumber: number;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  _count: { items: number };
};

export type Order = Omit<OrderSummary, '_count'> & {
  address: string;
  city: string;
  state: string;
  postalCode: string;
  updatedAt: string;
  items: OrderItem[];
  allowedTransitions: OrderStatus[];
};

export type OrderConfirmation = Pick<
  Order,
  'id' | 'orderNumber' | 'customerName' | 'customerEmail' | 'city' | 'status' | 'totalAmount' | 'createdAt'
> & { items: Omit<OrderItem, 'productId'>[] };