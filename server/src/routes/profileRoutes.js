import { Router } from 'express';
import { body } from 'express-validator';
import AuthController from '../controllers/AuthController.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = Router();

const updateProfileValidation = [
  body('nama')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Nama minimal 3 karakter'),
  body('email')
    .optional()
    .isString()
    .trim()
    .isEmail()
    .withMessage('Email tidak valid'),
];

const updatePasswordValidation = [
  body('currentPassword')
    .isString()
    .notEmpty()
    .withMessage('Kata sandi saat ini wajib diisi'),
  body('newPassword')
    .isString()
    .isLength({ min: 8, max: 128 })
    .withMessage('Kata sandi baru minimal 8 karakter'),
  body('confirmNewPassword')
    .isString()
    .notEmpty()
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage('Konfirmasi kata sandi baru tidak cocok'),
];

router.use(authMiddleware);

router.get('/', AuthController.getProfile);
router.put('/', updateProfileValidation, AuthController.updateProfile);
router.put('/password', updatePasswordValidation, AuthController.updatePassword);

export default router;
