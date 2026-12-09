import type { RequestHandler } from 'express';
import * as orderService from './order.service';
import { sendSuccess } from '../../utils/response';
import type { CreateOrderInput, ListOrdersQuery, UpdateStatusInput } from './order.schema';

export const create: RequestHandler = async (req, res) => {
  sendSuccess(res, await orderService.createOrder(req.body as CreateOrderInput), 201);
};

export const confirmation: RequestHandler<{ id: string }> =async (req, res) => {
  sendSuccess(res, await orderService.getConfirmation(req.params.id));
};

export const list: RequestHandler = async (_req, res) => {
  const { items, meta } = await orderService.listOrders(res.locals.query as ListOrdersQuery);
  sendSuccess(res, items, 200, meta);
};

export const getById: RequestHandler<{ id: string }> =async (req, res) => {
  sendSuccess(res, await orderService.getOrderById(req.params.id));
};

export const updateStatus: RequestHandler<{ id: string }> =async (req, res) => {
  const { status } = req.body as UpdateStatusInput;
  sendSuccess(res, await orderService.updateOrderStatus(req.params.id, status));
};