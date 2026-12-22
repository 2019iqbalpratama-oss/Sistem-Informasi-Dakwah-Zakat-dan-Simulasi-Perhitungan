import { Router } from 'express';
import { body } from 'express-validator';
import ZakatCalculatorController from '../controllers/ZakatCalculatorController.js';
import { calculatorRateLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

const ALLOWED_JENIS = ['penghasilan', 'maal', 'emas', 'fitrah'];
const ALLOWED_PERIODE = ['bulanan', 'tahunan'];

const hitungValidation = [
  body('jenis')
    .isString()
    .trim()
    .toLowerCase()
    .isIn(ALLOWED_JENIS)
    .withMessage("Field 'jenis' harus salah satu dari: penghasilan, maal, emas, fitrah"),
  body('periode')
    .optional()
    .isString()
    .trim()
    .toLowerCase()
    .isIn(ALLOWED_PERIODE)
    .withMessage("Field 'periode' harus 'bulanan' atau 'tahunan'"),
  body('pendapatan')
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Field 'pendapatan' harus angka >= 0"),
  body('nominal')
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Field 'nominal' harus angka >= 0"),
  body('bonusAtauLainnya')
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Field 'bonusAtauLainnya' harus angka >= 0"),
  body('pengeluaran')
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Field 'pengeluaran' harus angka >= 0"),
  body('aset')
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Field 'aset' harus angka >= 0"),
  body('hutang')
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Field 'hutang' harus angka >= 0"),
  body('hutangJatuhTempo')
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Field 'hutangJatuhTempo' harus angka >= 0"),
  body('haulTerpenuhi')
    .optional()
    .isBoolean({ strict: false })
    .withMessage("Field 'haulTerpenuhi' harus boolean"),
  body('beratEmasGram')
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Field 'beratEmasGram' harus angka >= 0"),
  body('jumlahJiwa')
    .optional()
    .isInt({ min: 0 })
    .withMessage("Field 'jumlahJiwa' harus bilangan bulat >= 0"),
  body('hargaEmas')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Field 'hargaEmas' harus angka > 0"),
  body('hargaBeras')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Field 'hargaBeras' harus angka > 0"),
];

router.get('/nisab', ZakatCalculatorController.getNisab);
router.post(
  '/hitung',
  calculatorRateLimiter,
  hitungValidation,
  ZakatCalculatorController.hitung
);

export default router;
