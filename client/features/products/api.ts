import type { Product, ProductInput } from '../../../shared/product';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch('/api/products' + path, init);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message || 'Не вдалося виконати запит (' + response.status + ').');
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const productsApi = {
  list: (signal: AbortSignal) => request<Product[]>('', { signal }),
  get: (id: string, signal: AbortSignal) => request<Product>('/' + encodeURIComponent(id), { signal }),
  save: (input: ProductInput, id?: string) => request<Product>(id ? '/' + encodeURIComponent(id) : '', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }),
  remove: (id: string) => request<void>('/' + encodeURIComponent(id), { method: 'DELETE' }),
};

export const currency = new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH' });
