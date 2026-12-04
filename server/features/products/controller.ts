import type { RequestHandler } from 'express';
import { ProductModel } from './model.js';

type ProductHandler = RequestHandler<{ id: string }>;
const missing = { message: 'Товар не знайдено.' };

export const listProducts: RequestHandler = async (_req, res) => {
  res.json(await ProductModel.find().sort({ createdAt: -1, _id: -1 }));
};

export const getProduct: ProductHandler = async (req, res) => {
  const product = await ProductModel.findById(req.params.id);
  if (!product) {
    res.status(404).json(missing);
    return;
  }
  res.json(product);
};

export const createProduct: RequestHandler = async (_req, res) => {
  const product = await ProductModel.create(res.locals.product);
  res.location('/api/products/' + product.id).status(201).json(product);
};

export const updateProduct: ProductHandler = async (req, res) => {
  const product = await ProductModel.findByIdAndUpdate(req.params.id, res.locals.product, {
    new: true,
    runValidators: true,
  });
  if (!product) {
    res.status(404).json(missing);
    return;
  }
  res.json(product);
};

export const deleteProduct: ProductHandler = async (req, res) => {
  const product = await ProductModel.findByIdAndDelete(req.params.id);
  if (!product) {
    res.status(404).json(missing);
    return;
  }
  res.sendStatus(204);
};
