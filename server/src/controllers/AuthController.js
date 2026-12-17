import { validationResult } from 'express-validator';
import UserModel from '../models/UserModel.js';
import { hashPassword, verifyPassword, signJwt } from '../utils/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';

function formatRegisterUser(row) {
  return {
    id: row.id,
    nama: row.nama,
    email: row.email,
    createdAt: row.created_at,
  };
}

function formatLoginUser(row) {
  return {
    id: row.id,
    nama: row.nama,
    email: row.email,
  };
}

function formatProfileUser(row) {
  return {
    id: row.id,
    nama: row.nama,
    email: row.email,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const AuthController = {
  async register(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Data registrasi tidak valid', 400, null);
      }

      const { nama, email, password } = req.body;
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        return sendError(res, 'Email sudah terdaftar', 409, null);
      }

      const passwordHash = await hashPassword(password);
      const user = await UserModel.create({ nama, email, passwordHash });

      return sendSuccess(
        res,
        'Registrasi akun berhasil',
        { user: formatRegisterUser(user) },
        201
      );
    } catch (err) {
      if (err?.code === '23505') {
        return sendError(res, 'Email sudah terdaftar', 409, null);
      }
      return next(err);
    }
  },

  async login(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Email atau kata sandi salah', 401, null);
      }

      const { email, password } = req.body;
      const user = await UserModel.findByEmail(email);
      if (!user) {
        return sendError(res, 'Email atau kata sandi salah', 401, null);
      }

      const isPasswordValid = await verifyPassword(password, user.password_hash);
      if (!isPasswordValid) {
        return sendError(res, 'Email atau kata sandi salah', 401, null);
      }

      const signed = signJwt({
        sub: String(user.id),
        email: user.email,
        nama: user.nama,
      });

      return sendSuccess(
        res,
        'Login berhasil',
        {
          tokenType: 'Bearer',
          algorithm: 'HS256',
          accessToken: signed.token,
          expiresIn: signed.expiresIn,
          user: formatLoginUser(user),
        },
        200
      );
    } catch (err) {
      return next(err);
    }
  },

  async logout(req, res, next) {
    try {
      const { jti, exp } = req.auth;
      const expiresAt = new Date(exp * 1000);

      await UserModel.revokeToken({
        jti,
        userId: req.user.id,
        expiresAt,
      });

      return sendSuccess(res, 'Logout berhasil', null, 200);
    } catch (err) {
      return next(err);
    }
  },

  async getProfile(req, res, next) {
    try {
      const user = await UserModel.findById(req.user.id);
      if (!user) {
        return sendError(res, 'Token tidak valid atau sudah kedaluwarsa', 401, null);
      }

      return sendSuccess(
        res,
        'Data profil berhasil diambil',
        { user: formatProfileUser(user) },
        200
      );
    } catch (err) {
      return next(err);
    }
  },

  async updateProfile(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(res, 'Data profil tidak valid', 400, null);
      }

      const { nama, email } = req.body;
      if (nama === undefined && email === undefined) {
        return sendError(res, 'Minimal satu field profil (nama atau email) harus diisi', 400, null);
      }

      const currentUser = await UserModel.findById(req.user.id);
      if (!currentUser) {
        return sendError(res, 'Token tidak valid atau sudah kedaluwarsa', 401, null);
      }

      if (email !== undefined) {
        const normalizedNewEmail = email.trim().toLowerCase();
        if (normalizedNewEmail !== currentUser.email) {
          const emailOwner = await UserModel.findByEmail(normalizedNewEmail);
          if (emailOwner && emailOwner.id !== currentUser.id) {
            return sendError(res, 'Email sudah terdaftar', 409, null);
          }
        }
      }

      const updatedUser = await UserModel.updateProfile(req.user.id, { nama, email });

      return sendSuccess(
        res,
        'Data profil berhasil diperbarui',
        { user: formatProfileUser(updatedUser) },
        200
      );
    } catch (err) {
      if (err?.code === '23505') {
        return sendError(res, 'Email sudah terdaftar', 409, null);
      }
      return next(err);
    }
  },

  async updatePassword(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendError(
          res,
          'Kata sandi saat ini salah atau konfirmasi tidak cocok',
          400,
          null
        );
      }

      const { currentPassword, newPassword, confirmNewPassword } = req.body;
      if (newPassword !== confirmNewPassword) {
        return sendError(
          res,
          'Kata sandi saat ini salah atau konfirmasi tidak cocok',
          400,
          null
        );
      }

      const user = await UserModel.findById(req.user.id);
      if (!user) {
        return sendError(res, 'Token tidak valid atau sudah kedaluwarsa', 401, null);
      }

      const isCurrentValid = await verifyPassword(currentPassword, user.password_hash);
      if (!isCurrentValid) {
        return sendError(
          res,
          'Kata sandi saat ini salah atau konfirmasi tidak cocok',
          400,
          null
        );
      }

      const newPasswordHash = await hashPassword(newPassword);
      await UserModel.updatePassword(user.id, newPasswordHash);

      return sendSuccess(res, 'Kata sandi berhasil diperbarui', null, 200);
    } catch (err) {
      return next(err);
    }
  },
};

export default AuthController;
