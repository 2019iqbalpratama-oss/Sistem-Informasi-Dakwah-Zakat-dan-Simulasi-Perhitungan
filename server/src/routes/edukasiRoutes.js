import { Router } from 'express';
import EdukasiZakatController from '../controllers/EdukasiZakatController.js';

const router = Router();

// Aturan Express 5: daftarkan route statis (/mustahik) SEBELUM route dinamis (/:slug)
router.get('/', EdukasiZakatController.getAll);
router.get('/mustahik', EdukasiZakatController.getMustahik);
router.get('/:slug', EdukasiZakatController.getBySlug);

export default router;
