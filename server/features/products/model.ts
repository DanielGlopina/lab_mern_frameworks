import { model, Schema } from 'mongoose';

const schema = new Schema({
  name: { type: String, required: true, trim: true, minlength: 2 },
  price: { type: Number, required: true, min: 0, validate: Number.isFinite },
  category: { type: String, trim: true, default: '' },
  stock: { type: Number, min: 0, default: 0, validate: Number.isSafeInteger },
  description: { type: String, default: '', maxlength: 200 },
  createdAt: { type: Date, default: Date.now },
}, { versionKey: false });

export const ProductModel = model('Product', schema);
