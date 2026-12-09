import { Router } from 'express';
import { requireAdmin } from './middleware/require-admin';
import { authRoutes } from './modules/auth/auth.routes';
import { categoryRoutes } from './modules/categories/category.routes';
import { adminProductRoutes, publicProductRoutes } from './modules/products/product.routes';
import { adminOrderRoutes, publicOrderRoutes } from './modules/orders/order.routes';

export const routes = Router();

routes.get('/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

// Public
routes.use('/auth', authRoutes);
routes.use('/categories', categoryRoutes);
routes.use('/products', publicProductRoutes);
routes.use('/orders', publicOrderRoutes);

// Admin: one guard protects everything below /admin
const adminRoutes = Router();
adminRoutes.use(requireAdmin);
adminRoutes.use('/products', adminProductRoutes);
adminRoutes.use('/orders', adminOrderRoutes);
routes.use('/admin', adminRoutes);