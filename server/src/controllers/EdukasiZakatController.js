import EdukasiModel from '../models/EdukasiModel.js';
import { memoryCache } from '../utils/cache.js';
import { sendSuccess, sendError } from '../utils/response.js';

const DALIL_UTAMA_MUSTAHIK = {
  surat: 'QS. At-Taubah: 60',
  isi_dalil_arab:
    'إِنَّمَا الصَّدَقَاتُ لِلْفُقَرَاءِ وَالْمَسَاكِينِ وَالْعَامِلِينَ عَلَيْهَا وَالْمُؤَلَّفَةِ قُلُوبُهُمْ وَفِي الرِّقَابِ وَالْغَارِمِينَ وَفِي سَبِيلِ اللَّهِ وَابْنِ السَّبِيلِ ۖ فَرِيضَةً مِّنَ اللَّهِ ۗ وَاللَّهُ عَلِيمٌ حَكِيمٌ',
  dalil_latin:
    'Innamash-shadaqatu lil-fuqara`i wal-masakini wal-`amilina `alaiha wal-mu`allafati qulubuhum wa fir-riqabi wal-gharimina wa fi sabilillahi wabnis-sabil, faridhatam minallah, wallahu `alimun hakim.',
  terjemahan:
    'Sesungguhnya zakat itu hanyalah untuk orang-orang fakir, orang miskin, amil zakat, yang dilunakkan hatinya (mualaf), untuk (memerdekakan) hamba sahaya, untuk (membebaskan) orang yang berutang, untuk jalan Allah dan untuk orang yang sedang dalam perjalanan, sebagai kewajiban dari Allah. Allah Maha Mengetahui, Mahabijaksana.',
  sumber_rujukan: 'QS. At-Taubah: 60 (Terjemahan Al-Qur`an Kemenag RI)',
};

export const EdukasiZakatController = {
  async getAll(req, res, next) {
    try {
      const kategoriParam =
        typeof req.query.kategori === 'string' && req.query.kategori.trim().length > 0
          ? req.query.kategori.trim()
          : null;

      const cacheKey = `edukasi:list:${kategoriParam ? kategoriParam.toLowerCase() : 'all'}`;
      const cached = memoryCache.get(cacheKey);

      if (cached) {
        res.set('X-Cache', 'HIT');
        return sendSuccess(res, 'Daftar materi edukasi berhasil diambil', cached, 200);
      }

      const items = await EdukasiModel.findAll({ kategori: kategoriParam });
      const payload = {
        total: items.length,
        kategori: kategoriParam || 'semua',
        items,
      };

      memoryCache.set(cacheKey, payload);
      res.set('X-Cache', 'MISS');

      return sendSuccess(res, 'Daftar materi edukasi berhasil diambil', payload, 200);
    } catch (err) {
      return next(err);
    }
  },

  async getMustahik(_req, res, next) {
    try {
      const cacheKey = 'edukasi:mustahik';
      const cached = memoryCache.get(cacheKey);

      if (cached) {
        res.set('X-Cache', 'HIT');
        return sendSuccess(res, 'Daftar 8 golongan mustahik berhasil diambil', cached, 200);
      }

      const items = await EdukasiModel.findMustahikList();
      const payload = {
        dalil: 'QS. At-Taubah: 60',
        dalil_utama: DALIL_UTAMA_MUSTAHIK,
        total: items.length,
        items,
      };

      memoryCache.set(cacheKey, payload);
      res.set('X-Cache', 'MISS');

      return sendSuccess(res, 'Daftar 8 golongan mustahik berhasil diambil', payload, 200);
    } catch (err) {
      return next(err);
    }
  },

  async getBySlug(req, res, next) {
    try {
      const slug = typeof req.params.slug === 'string' ? req.params.slug.trim() : '';
      if (!slug) {
        return sendError(res, 'Materi edukasi tidak ditemukan', 404, null);
      }

      const cacheKey = `edukasi:slug:${slug.toLowerCase()}`;
      const cached = memoryCache.get(cacheKey);

      if (cached) {
        res.set('X-Cache', 'HIT');
        return sendSuccess(res, 'Detail materi edukasi berhasil diambil', { item: cached }, 200);
      }

      const item = await EdukasiModel.findBySlug(slug);
      if (!item) {
        return sendError(res, 'Materi edukasi tidak ditemukan', 404, null);
      }

      memoryCache.set(cacheKey, item);
      res.set('X-Cache', 'MISS');

      return sendSuccess(res, 'Detail materi edukasi berhasil diambil', { item }, 200);
    } catch (err) {
      return next(err);
    }
  },
};

export default EdukasiZakatController;
