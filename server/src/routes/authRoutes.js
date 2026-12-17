import { Router } from 'express';
import { body } from 'express-validator';
import AuthController from '../controllers/AuthController.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = Router();

const registerValidation = [
  body('nama')
    .isString()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Nama minimal 3 karakter'),
  body('email')
    .isString()
    .trim()
    .isEmail()
    .withMessage('Email tidak valid'),
  body('password')
    .isString()
    .isLength({ min: 8, max: 128 })
    .withMessage('Kata sandi minimal 8 karakter'),
];

const loginValidation = [
  body('email')
    .isString()
    .trim()
    .isEmail()
    .withMessage('Email wajib diisi dengan format yang valid'),
  body('password')
    .isString()
    .notEmpty()
    .withMessage('Kata sandi wajib diisi'),
];

router.post('/register', registerValidation, AuthController.register);
router.post('/login', loginValidation, AuthController.login);
router.post('/logout', authMiddleware, AuthController.logout);

export default router;
