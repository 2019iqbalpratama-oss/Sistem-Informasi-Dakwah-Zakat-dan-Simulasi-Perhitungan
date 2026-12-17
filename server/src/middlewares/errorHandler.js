import { sendError } from '../utils/response.js';
import { env } from '../config/env.js';

export class AppError extends Error {
  constructor(message, statusCode = 500, data = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.data = data;
  }
}

export function notFoundHandler(req, res) {
  return sendError(
    res,
    `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
    404,
    null
  );
}

export function globalErrorHandler(err, _req, res, _next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, 'Format JSON pada request body tidak valid', 400, null);
  }

  if (err?.type === 'entity.too.large') {
    return sendError(res, 'Ukuran payload melebihi batas maksimum 1MB', 413, null);
  }

  if (err?.code === '23505') {
    return sendError(res, 'Data duplikat terdeteksi pada database', 409, null);
  }

  if (err?.code === '22P02') {
    return sendError(res, 'Format parameter input tidak valid', 400, null);
  }

  const statusCode =
    err instanceof AppError || Number.isInteger(err?.statusCode)
      ? err.statusCode
      : 500;

  if (statusCode >= 500 && env.nodeEnv !== 'test') {
    console.error('[GlobalErrorHandler]', err);
  }

  const message =
    statusCode >= 500 && env.nodeEnv === 'production'
      ? 'Terjadi kesalahan internal pada server'
      : err?.message || 'Terjadi kesalahan internal pada server';

  return sendError(res, message, statusCode, err?.data ?? null);
}
