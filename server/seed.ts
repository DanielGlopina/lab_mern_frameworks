import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import { connectDB } from './db.js';
import { ProductModel } from './features/products/model.js';
import type { ProductInput } from '../shared/product.js';

const source = new URL('./catalog.json', import.meta.url);
type LegacyProduct = Omit<ProductInput, 'name'> & { title: string; id: string };

try {
  const { products } = JSON.parse(await readFile(source, 'utf8')) as { products: LegacyProduct[] };
  await connectDB();
  for (const { id, title, ...fields } of products) {
    const key = Buffer.from(id, 'utf8').toString('hex').padStart(24, '0');
    await ProductModel.updateOne(
      { _id: key },
      { $setOnInsert: { ...fields, name: title, createdAt: new Date() } },
      { upsert: true },
    );
  }
  console.log('Imported ' + products.length + ' catalog entries.');
} finally {
  await mongoose.disconnect();
}
