export interface ProductInput {
  name: string;
  price: number;
  category: string;
  stock: number;
  description: string;
}

export interface Product extends ProductInput {
  _id: string;
  createdAt: string;
}
