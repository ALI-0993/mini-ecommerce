import { Router } from 'express';
import { validate } from '../../middleware/validate';
import * as ctrl from './order.controller';
import { createOrderSchema, listOrdersQuerySchema, orderIdParamSchema, updateStatusSchema } from './order.schema';

export const publicOrderRoutes = Router();
publicOrderRoutes.post('/', validate({ body: createOrderSchema }), ctrl.create);
publicOrderRoutes.get('/:id/confirmation', validate({ params: orderIdParamSchema }), ctrl.confirmation);

// Mounted under /admin, which applies requireAdmin
export const adminOrderRoutes = Router();
adminOrderRoutes.get('/', validate({ query: listOrdersQuerySchema }), ctrl.list);
adminOrderRoutes.get('/:id', validate({ params: orderIdParamSchema }), ctrl.getById);
adminOrderRoutes.patch(
  '/:id/status',
  validate({ params: orderIdParamSchema, body: updateStatusSchema }),
  ctrl.updateStatus,
);