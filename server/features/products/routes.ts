import { Router } from 'express';
import { isObjectIdOrHexString } from 'mongoose';
import { createProduct, deleteProduct, getProduct, listProducts, updateProduct } from './controller.js';
import { validateProduct } from './validate.js';

export const products = Router();
products.param('id', (_req, res, next, id: string) => {
  if (!isObjectIdOrHexString(id)) {
    res.status(400).json({ message: 'Некоректний ідентифікатор товару.' });
    return;
  }
  next();
});
products.get('/', listProducts);
products.post('/', validateProduct, createProduct);
products.get('/:id', getProduct);
products.put('/:id', validateProduct, updateProduct);
products.delete('/:id', deleteProduct);
