import type { RequestHandler } from 'express';
import * as productService from './product.service';
import { sendSuccess } from '../../utils/response';
import type { AdminListQuery, CreateProductInput, PublicListQuery, UpdateProductInput } from './product.schema';

export const listPublic: RequestHandler = async (_req, res) => {
  const { items, meta } = await productService.listProducts(res.locals.query as PublicListQuery, { onlyActive: true });
  sendSuccess(res, items, 200, meta);
};

export const getBySlug: RequestHandler<{ slug: string }> =async (req, res) => {
  sendSuccess(res, await productService.getActiveBySlug(req.params.slug));
};

export const listAdmin: RequestHandler = async (_req, res) => {
  const { items, meta } = await productService.listProducts(res.locals.query as AdminListQuery, { onlyActive: false });
  sendSuccess(res, items, 200, meta);
};

export const getById: RequestHandler<{ id: string }> =async (req, res) => {
  sendSuccess(res, await productService.getById(req.params.id));
};

export const create: RequestHandler = async (req, res) => {
  sendSuccess(res, await productService.createProduct(req.body as CreateProductInput), 201);
};

export const update: RequestHandler<{ id: string }> =async (req, res) => {
  sendSuccess(res, await productService.updateProduct(req.params.id, req.body as UpdateProductInput));
};

export const remove: RequestHandler<{ id: string }> =async (req, res) => {
  sendSuccess(res, await productService.deleteProduct(req.params.id));
};