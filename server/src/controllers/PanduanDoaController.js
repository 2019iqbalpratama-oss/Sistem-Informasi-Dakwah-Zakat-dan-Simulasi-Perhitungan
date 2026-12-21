import { validationResult } from 'express-validator';
import PanduanDoaModel from '../models/PanduanDoaModel.js';
import { memoryCache } from '../utils/cache.js';
import { sendSuccess, sendError } from '../utils/response.js';

function groupByJenis(items) {
  const grouped = {
    tata_cara: [],
    niat: [],
    doa: [],
  };

  for (const item of items) {
    if (item.jenis === 'tata_cara') {
      grouped.tata_cara.push(item);
    } else if (item.jenis === 'niat') {
      grouped.niat.push(item);
    } else if (item.jenis === 'doa') {
      grouped.doa.push(item);
    }
  }

  return grouped;
}

export const PanduanDoaController = {
  async getAll(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(
          res,
          "Parameter 'jenis' harus salah satu dari: tata_cara, niat, doa",
          400,
          null
        );
      }

      const jenisParam =
        typeof req.query.jenis === 'string' && req.query.jenis.trim().length > 0
          ? req.query.jenis.trim().toLowerCase()
          : null;

      const cacheKey = `panduan:list:${jenisParam || 'all'}`;
      const cached = memoryCache.get(cacheKey);
      if (cached) {
        res.set('X-Cache', 'HIT');
        return sendSuccess(res, 'Daftar panduan zakat berhasil diambil', cached, 200);
      }

      const items = await PanduanDoaModel.findAll({ jenis: jenisParam });
      const payload = {
        total: items.length,
        filter_jenis: jenisParam || 'semua',
        items,
        grouped: groupByJenis(items),
      };

      memoryCache.set(cacheKey, payload);
      res.set('X-Cache', 'MISS');

      return sendSuccess(res, 'Daftar panduan zakat berhasil diambil', payload, 200);
    } catch (err) {
      return next(err);
    }
  },

  async getNiat(_req, res, next) {
    try {
      const cacheKey = 'panduan:niat';
      const cached = memoryCache.get(cacheKey);
      if (cached) {
        res.set('X-Cache', 'HIT');
        return sendSuccess(res, 'Daftar bacaan niat zakat berhasil diambil', cached, 200);
      }

      const items = await PanduanDoaModel.findByJenis('niat');
      const payload = {
        total: items.length,
        items,
      };

      memoryCache.set(cacheKey, payload);
      res.set('X-Cache', 'MISS');

      return sendSuccess(res, 'Daftar bacaan niat zakat berhasil diambil', payload, 200);
    } catch (err) {
      return next(err);
    }
  },

  async getDoa(_req, res, next) {
    try {
      const cacheKey = 'panduan:doa';
      const cached = memoryCache.get(cacheKey);
      if (cached) {
        res.set('X-Cache', 'HIT');
        return sendSuccess(res, 'Daftar doa zakat berhasil diambil', cached, 200);
      }

      const items = await PanduanDoaModel.findByJenis('doa');
      const payload = {
        total: items.length,
        items,
      };

      memoryCache.set(cacheKey, payload);
      res.set('X-Cache', 'MISS');

      return sendSuccess(res, 'Daftar doa zakat berhasil diambil', payload, 200);
    } catch (err) {
      return next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(
          res,
          "Parameter 'id' harus berupa bilangan bulat positif",
          400,
          null
        );
      }

      const id = Number.parseInt(req.params.id, 10);
      const cacheKey = `panduan:id:${id}`;
      const cached = memoryCache.get(cacheKey);
      if (cached) {
        res.set('X-Cache', 'HIT');
        return sendSuccess(res, 'Detail panduan zakat berhasil diambil', { item: cached }, 200);
      }

      const item = await PanduanDoaModel.findById(id);
      if (!item) {
        return sendError(res, 'Panduan zakat tidak ditemukan', 404, null);
      }

      memoryCache.set(cacheKey, item);
      res.set('X-Cache', 'MISS');

      return sendSuccess(res, 'Detail panduan zakat berhasil diambil', { item }, 200);
    } catch (err) {
      return next(err);
    }
  },
};

export default PanduanDoaController;
