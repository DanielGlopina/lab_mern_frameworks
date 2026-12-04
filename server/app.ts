import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import { products } from './features/products/routes.js';

export function createApp() {
  const app = express();
  const allowedOrigins = (process.env.CLIENT_ORIGINS ?? 'http://localhost:5173')
    .split(',').map((origin) => origin.trim()).filter(Boolean);
  app.use(cors({ origin: allowedOrigins, methods: ['GET', 'POST', 'PUT', 'DELETE'] }));
  app.use(express.json({ limit: '16kb' }));
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/products', products);
  app.use('/api', (_req, res) => res.status(404).json({ message: 'Маршрут API не знайдено.' }));

  const client = fileURLToPath(new URL('../client/', import.meta.url));
  app.use(express.static(client, { index: false }));
  app.get(/.*/, (_req, res, next) => res.sendFile('index.html', { root: client }, next));

  const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
    if (error.name === 'ValidationError' || error.status === 400) {
      res.status(400).json({ message: 'Некоректні дані запиту.' });
    } else if (error.status === 413) {
      res.status(413).json({ message: 'Запит завеликий.' });
    } else if (error.status === 404) {
      res.status(404).json({ message: 'Сторінку не знайдено.' });
    } else {
      console.error(error);
      res.status(500).json({ message: 'Помилка сервера.' });
    }
  };
  app.use(handleError);
  return app;
}
