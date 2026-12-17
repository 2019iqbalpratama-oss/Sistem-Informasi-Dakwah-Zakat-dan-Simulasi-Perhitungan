import { verifyJwt } from '../utils/auth.js';
import UserModel from '../models/UserModel.js';
import { sendError } from '../utils/response.js';

export async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, 'Autentikasi diperlukan', 401, null);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return sendError(res, 'Autentikasi diperlukan', 401, null);
  }

  let payload;
  try {
    payload = verifyJwt(token);
  } catch {
    return sendError(res, 'Token tidak valid atau sudah kedaluwarsa', 401, null);
  }

  try {
    const revoked = await UserModel.isTokenRevoked(payload.jti);
    if (revoked) {
      return sendError(res, 'Token tidak valid atau sudah kedaluwarsa', 401, null);
    }

    const userId = Number(payload.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      return sendError(res, 'Token tidak valid atau sudah kedaluwarsa', 401, null);
    }

    req.user = {
      id: userId,
      email: payload.email,
      nama: payload.nama,
    };
    req.auth = {
      token,
      jti: payload.jti,
      exp: payload.exp,
    };

    return next();
  } catch (err) {
    return next(err);
  }
}

export default authMiddleware;
