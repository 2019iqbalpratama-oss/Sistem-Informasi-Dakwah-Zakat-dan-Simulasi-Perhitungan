import './src/config/env.js';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './src/config/env.js';
import pool from './src/config/database.js';
import { sanitizeInput } from './src/middlewares/sanitize.js';
import { apiRateLimiter } from './src/middlewares/rateLimiter.js';
import {
  AppError,
  notFoundHandler,
  globalErrorHandler,
} from './src/middlewares/errorHandler.js';
import { sendSuccess, sendError } from './src/utils/response.js';
import authRoutes from './src/routes/authRoutes.js';
import profileRoutes from './src/routes/profileRoutes.js';
import edukasiRoutes from './src/routes/edukasiRoutes.js';
import panduanRoutes from './src/routes/panduanRoutes.js';
import kalkulatorRoutes from './src/routes/kalkulatorRoutes.js';
import faqRoutes from './src/routes/faqRoutes.js';
import docsRoutes from './src/routes/docsRoutes.js';

const app = express();

app.set('trust proxy', 1);

app.use(helmet());

const allowedOrigins = env.corsOrigin
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new AppError('Origin tidak diizinkan oleh kebijakan CORS', 403));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

if (env.nodeEnv !== 'test') {
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
}

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(sanitizeInput);

app.use('/api/v1', apiRateLimiter);

// Health Check Endpoint (#1 — api-contract.json)
app.get('/api/v1/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    return sendSuccess(
      res,
      'Layanan Sakinah Zakat berjalan normal',
      {
        status: 'ok',
        database: 'connected',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
      },
      200
    );
  } catch (err) {
    if (env.nodeEnv !== 'test') {
      console.error('[HealthCheck Error]', err.message);
    }
    return sendError(res, 'Koneksi database tidak tersedia', 503, null);
  }
});

// Modul Auth & Profil JWT HS256
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/profile', profileRoutes);

// Modul Katalog Edukasi & Dakwah Fiqh (Fase 1)
app.use('/api/v1/edukasi', edukasiRoutes);

// Modul Panduan Ibadah, Niat & Kumpulan Doa Zakat (Fase 2)
app.use('/api/v1/panduan', panduanRoutes);

// Modul Engine Kalkulator Zakat Interaktif (Fase 3)
app.use('/api/v1/kalkulator', kalkulatorRoutes);

// Modul FAQ Kontemporer, Pencarian FTS & Rujukan Fiqh (Fase 4)
app.use('/api/v1/faq', faqRoutes);

// Modul Dokumentasi OpenAPI v2.0.0 (Fase 5 — Endpoint #20)
app.use('/api/v1/docs', docsRoutes);

// 404 & Global Error Handler
app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
