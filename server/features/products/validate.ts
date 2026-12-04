import type { RequestHandler } from 'express';
import type { ProductInput } from '../../../shared/product.js';

export const validateProduct: RequestHandler = (req, res, next) => {
  const { name, price, category = '', stock = 0, description = '' } = req.body ?? {};
  let message = '';
  if (typeof name !== 'string' || name.trim().length < 2) {
    message = 'Назва має містити щонайменше два символи.';
  } else if (!Number.isFinite(price) || price < 0) {
    message = 'Ціна має бути невід’ємним числом.';
  } else if (typeof category !== 'string') {
    message = 'Категорія має бути текстом.';
  } else if (!Number.isSafeInteger(stock) || stock < 0) {
    message = 'Залишок має бути цілим невід’ємним числом.';
  } else if (typeof description !== 'string' || description.length > 200) {
    message = 'Опис має містити до 200 символів.';
  }
  if (message) {
    res.status(400).json({ message });
    return;
  }
  const product: ProductInput = { name: name.trim(), price, category: category.trim(), stock, description };
  res.locals.product = product;
  next();
};
