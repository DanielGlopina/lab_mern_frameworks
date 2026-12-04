import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Catalog } from './features/products/Catalog';
import { ProductDetails, ProductForm } from './features/products/ProductPage';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <header className="top"><Link to="/" className="brand">Техносклад<span>.</span></Link></header>
    <main>
      <Routes>
        <Route path="/" element={<Catalog />} />
        <Route path="/products" element={<Catalog />} />
        <Route path="/products/new" element={<ProductForm key="new" />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/products/:id/edit" element={<ProductForm key="edit" />} />
        <Route path="*" element={<><h1>Сторінку не знайдено</h1><Link to="/">Повернутися до каталогу</Link></>} />
      </Routes>
    </main>
  </BrowserRouter>,
);
