import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Product, ProductInput } from '../../../shared/product';
import { currency, productsApi } from './api';

function useProduct(id?: string) {
  const [result, setResult] = useState<{ id: string; data?: Product; error?: string }>();
  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    productsApi.get(id, controller.signal).then((data) => {
      if (!controller.signal.aborted) setResult({ id, data });
    }).catch((error: Error) => {
      if (!controller.signal.aborted) setResult({ id, error: error.message });
    });
    return () => controller.abort();
  }, [id]);
  return result?.id === id ? result : undefined;
}

export function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const result = useProduct(id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const product = result?.data;

  async function remove(item: Product) {
    if (!confirm('Видалити «' + item.name + '»?')) return;
    setBusy(true);
    setError('');
    try {
      await productsApi.remove(item._id);
      navigate('/products', { replace: true });
    } catch (error) {
      setError((error as Error).message);
      setBusy(false);
    }
  }

  return <>
    <Link className="back" to="/products">← Каталог</Link>
    {!result && <p role="status">Завантаження товару…</p>}
    {result?.error && <p role="alert">{result.error}</p>}
    {product && <article className="panel detail">
      <span className="category">{product.category || 'Без категорії'}</span>
      <h1>{product.name}</h1>
      {product.description && <p>{product.description}</p>}
      <dl><dt>Ціна</dt><dd>{currency.format(product.price)}</dd>
        <dt>Залишок</dt><dd>{product.stock} шт.</dd></dl>
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <Link className="button primary" to={'/products/' + product._id + '/edit'}>Редагувати</Link>
        <button className="danger" disabled={busy} onClick={() => void remove(product)}>Видалити</button>
      </div>
    </article>}
  </>;
}

export function ProductForm() {
  const { id } = useParams();
  const result = useProduct(id);
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const product: ProductInput = {
      name: String(data.get('name')).trim(),
      price: Number(data.get('price')),
      category: String(data.get('category')),
      stock: Number(data.get('stock')),
      description: String(data.get('description')),
    };
    setBusy(true);
    setError('');
    try {
      const saved = await productsApi.save(product, id);
      navigate('/products/' + saved._id, { replace: true });
    } catch (error) {
      setError((error as Error).message);
      setBusy(false);
    }
  }

  const product = result?.data;
  const back = id ? '/products/' + id : '/products';
  return <>
    <Link className="back" to={back}>← Назад</Link>
    <h1>{id ? 'Редагувати товар' : 'Новий товар'}</h1>
    {id && !result && <p role="status">Завантаження товару…</p>}
    {result?.error && <p role="alert">{result.error}</p>}
    {(!id || product) && <form key={id ?? 'new'} className="panel form" onSubmit={save}>
      <fieldset disabled={busy}>
        <label>Назва<input name="name" required minLength={2} defaultValue={product?.name} /></label>
        <label>Категорія<input name="category" defaultValue={product?.category} /></label>
        <div className="fields">
          <label>Ціна, грн<input name="price" type="number" min={0} step="any" required defaultValue={product?.price} /></label>
          <label>Залишок, шт.<input name="stock" type="number" min={0} step={1} required defaultValue={product?.stock ?? 0} /></label>
        </div>
        <label>Опис<textarea name="description" rows={4} maxLength={200} defaultValue={product?.description} /></label>
        {error && <p role="alert">{error}</p>}
        <div className="actions">
          <button className="primary" type="submit">{busy ? 'Збереження…' : 'Зберегти'}</button>
          <Link className="button" to={back}>Скасувати</Link>
        </div>
      </fieldset>
    </form>}
  </>;
}
