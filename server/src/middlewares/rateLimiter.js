import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { sendError } from '../utils/response.js';

export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: Number.isFinite(env.rateLimitMax) && env.rateLimitMax > 0 ? env.rateLimitMax : 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, res) =>
    sendError(
      res,
      'Terlalu banyak permintaan. Silakan coba lagi dalam 1 menit.',
      429,
      null
    ),
});

export const calcRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit:
    Number.isFinite(env.calcRateLimitMax) && env.calcRateLimitMax > 0
      ? env.calcRateLimitMax
      : 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, res) =>
    sendError(
      res,
      'Terlalu banyak permintaan kalkulator zakat. Silakan coba lagi dalam 1 menit.',
      429,
      null
    ),
});

export const calculatorRateLimiter = calcRateLimiter;
