import { Router } from 'express';
import { param, query } from 'express-validator';
import PanduanDoaController from '../controllers/PanduanDoaController.js';

const router = Router();

const ALLOWED_JENIS = ['tata_cara', 'niat', 'doa'];

const getAllValidation = [
  query('jenis')
    .optional()
    .isString()
    .trim()
    .toLowerCase()
    .isIn(ALLOWED_JENIS)
    .withMessage("Parameter 'jenis' harus salah satu dari: tata_cara, niat, doa"),
];

const getByIdValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage("Parameter 'id' harus berupa bilangan bulat positif"),
];

// Aturan Express 5: daftarkan route statis (/niat, /doa) SEBELUM route dinamis (/:id)
router.get('/', getAllValidation, PanduanDoaController.getAll);
router.get('/niat', PanduanDoaController.getNiat);
router.get('/doa', PanduanDoaController.getDoa);
router.get('/:id', getByIdValidation, PanduanDoaController.getById);

export default router;
