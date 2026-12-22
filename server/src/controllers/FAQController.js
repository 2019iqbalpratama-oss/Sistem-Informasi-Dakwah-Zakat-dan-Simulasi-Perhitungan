import { validationResult } from 'express-validator';
import FaqModel from '../models/FaqModel.js';
import { memoryCache } from '../utils/cache.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const FAQController = {
  async getAll(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Parameter query FAQ tidak valid', 400, null);
      }

      const kategoriParam =
        typeof req.query.kategori === 'string' && req.query.kategori.trim().length > 0
          ? req.query.kategori.trim()
          : null;

      const hasPage = req.query.page !== undefined && req.query.page !== '';
      const hasLimit = req.query.limit !== undefined && req.query.limit !== '';
      const page = hasPage ? Number.parseInt(req.query.page, 10) : null;
      const limit = hasLimit ? Number.parseInt(req.query.limit, 10) : null;

      const cacheKey = `faq:list:${kategoriParam ? kategoriParam.toLowerCase() : 'all'}:${page || 'all'}:${limit || 'all'}`;
      const cached = memoryCache.get(cacheKey);
      if (cached) {
        res.set('X-Cache', 'HIT');
        return sendSuccess(res, 'Daftar FAQ zakat berhasil diambil', cached, 200);
      }

      const { total, items } = await FaqModel.findAll({
        kategori: kategoriParam,
        page,
        limit,
      });

      const payload = {
        total,
        kategori: kategoriParam || 'semua',
        items,
        pagination: {
          page: page || 1,
          limit: limit || total || 10,
          total,
        },
      };

      memoryCache.set(cacheKey, payload);
      res.set('X-Cache', 'MISS');

      return sendSuccess(res, 'Daftar FAQ zakat berhasil diambil', payload, 200);
    } catch (err) {
      return next(err);
    }
  },

  async search(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(
          res,
          "Parameter pencarian 'q' wajib diisi minimal 2 karakter",
          400,
          null
        );
      }

      const queryText = String(req.query.q).trim();
      const kategoriParam =
        typeof req.query.kategori === 'string' && req.query.kategori.trim().length > 0
          ? req.query.kategori.trim()
          : null;

      const items = await FaqModel.search(queryText, kategoriParam);

      return sendSuccess(
        res,
        'Hasil pencarian FAQ berhasil diambil',
        {
          query: queryText,
          kategori: kategoriParam || 'semua',
          total: items.length,
          items,
        },
        200
      );
    } catch (err) {
      return next(err);
    }
  },

  async getCategories(_req, res, next) {
    try {
      const cacheKey = 'faq:kategori';
      const cached = memoryCache.get(cacheKey);
      if (cached) {
        res.set('X-Cache', 'HIT');
        return sendSuccess(res, 'Daftar kategori FAQ berhasil diambil', cached, 200);
      }

      const items = await FaqModel.getCategories();
      const payload = {
        total: items.length,
        items,
      };

      memoryCache.set(cacheKey, payload);
      res.set('X-Cache', 'MISS');

      return sendSuccess(res, 'Daftar kategori FAQ berhasil diambil', payload, 200);
    } catch (err) {
      return next(err);
    }
  },

  async getRujukan(_req, res, next) {
    try {
      const cacheKey = 'faq:rujukan';
      const cached = memoryCache.get(cacheKey);
      if (cached) {
        res.set('X-Cache', 'HIT');
        return sendSuccess(res, 'Daftar rujukan syariah berhasil diambil', cached, 200);
      }

      const items = await FaqModel.getRujukan();
      const payload = {
        total: items.length,
        items,
      };

      memoryCache.set(cacheKey, payload);
      res.set('X-Cache', 'MISS');

      return sendSuccess(res, 'Daftar rujukan syariah berhasil diambil', payload, 200);
    } catch (err) {
      return next(err);
    }
  },
};

export default FAQController;
