import { Router } from 'express';
import { validate } from '../../middleware/validate';
import * as ctrl from './product.controller';
import {
  adminListQuerySchema,
  createProductSchema,
  idParamSchema,
  publicListQuerySchema,
  slugParamSchema,
  updateProductSchema,
} from './product.schema';

export const publicProductRoutes = Router();
publicProductRoutes.get('/', validate({ query: publicListQuerySchema }), ctrl.listPublic);
publicProductRoutes.get('/:slug', validate({ params: slugParamSchema }), ctrl.getBySlug);

// Mounted under /admin, which applies requireAdmin
export const adminProductRoutes = Router();
adminProductRoutes.get('/', validate({ query: adminListQuerySchema }), ctrl.listAdmin);
adminProductRoutes.get('/:id', validate({ params: idParamSchema }), ctrl.getById);
adminProductRoutes.post('/', validate({ body: createProductSchema }), ctrl.create);
adminProductRoutes.patch('/:id', validate({ params: idParamSchema, body: updateProductSchema }), ctrl.update);
adminProductRoutes.delete('/:id', validate({ params: idParamSchema }), ctrl.remove);