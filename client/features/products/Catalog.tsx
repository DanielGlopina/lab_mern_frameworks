import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../../../shared/product';
import { currency, productsApi } from './api';

const pageSize = 6;

export function Catalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    productsApi.list(controller.signal).then(setProducts).catch((error: Error) => {
      if (!controller.signal.aborted) setError(error.message);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [retry]);

  const categories = [...new Set(products.map((product) => product.category).filter(Boolean))].sort();
  const term = search.trim().toLowerCase();
  const filtered = products.filter((product) =>
    (!category || product.category === category) &&
    (product.name.toLowerCase().includes(term) || product.category.toLowerCase().includes(term)),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  return <>
    <section className="heading">
      <h1>Каталог техніки</h1>
      <Link className="button primary" to="/products/new">+ Додати товар</Link>
    </section>
    <section className="toolbar" aria-label="Фільтри каталогу">
      <label>Пошук<input type="search" placeholder="Назва або категорія" value={search}
        onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
      <label>Категорія<select value={category}
        onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
        <option value="">Усі категорії</option>
        {categories.map((value) => <option key={value}>{value}</option>)}
      </select></label>
    </section>
    {loading && <p role="status">Завантаження каталогу…</p>}
    {error && <div className="panel" role="alert"><p>{error}</p>
      <button onClick={() => setRetry(retry + 1)}>Повторити</button></div>}
    {!loading && !error && <>
      <p className="count">Знайдено товарів: {filtered.length}</p>
      {visible.length === 0 && <p className="panel">{products.length ? 'За цими фільтрами товарів немає.' : 'У каталозі ще немає товарів.'}</p>}
      <div className="grid">
        {visible.map((product) => <article className="card" key={product._id}>
          <span className="category">{product.category || 'Без категорії'}</span>
          <h2><Link to={'/products/' + product._id}>{product.name}</Link></h2>
          {product.description && <p>{product.description}</p>}
          <div className="card-footer">
            <strong>{currency.format(product.price)}</strong>
            <span>{product.stock ? 'В наявності · ' + product.stock : 'Немає в наявності'}</span>
          </div>
        </article>)}
      </div>
      {pageCount > 1 && <nav className="pagination" aria-label="Сторінки каталогу">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>Назад</button>
        <span>{page} / {pageCount}</span>
        <button disabled={page === pageCount} onClick={() => setPage(page + 1)}>Далі</button>
      </nav>}
    </>}
  </>;
}
