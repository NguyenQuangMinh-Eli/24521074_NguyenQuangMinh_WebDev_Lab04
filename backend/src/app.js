import express from 'express';
import cors from 'cors';
import { createSwipeRouter } from './hw2-swipe-deck/swipeRouter.js';

export function createApp({
  ProfileModel,
  SwipeModel,
  corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173',
} = {}) {
  const app = express();

  app.use(cors({ origin: corsOrigin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api', createSwipeRouter({ ProfileModel, SwipeModel }));

  return app;
}
