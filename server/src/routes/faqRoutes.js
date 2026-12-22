import { Router } from 'express';
import { query } from 'express-validator';
import FAQController from '../controllers/FAQController.js';

const router = Router();

const getAllValidation = [
  query('kategori').optional().isString().trim(),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage("Parameter 'page' harus bilangan bulat >= 1"),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Parameter 'limit' harus bilangan bulat antara 1 hingga 100"),
];

const searchValidation = [
  query('q')
    .isString()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage("Parameter pencarian 'q' wajib diisi minimal 2 karakter"),
  query('kategori').optional().isString().trim(),
];

// Aturan Express 5: daftarkan route statis /search, /kategori, /rujukan secara eksplisit
router.get('/', getAllValidation, FAQController.getAll);
router.get('/search', searchValidation, FAQController.search);
router.get('/kategori', FAQController.getCategories);
router.get('/rujukan', FAQController.getRujukan);

export default router;
