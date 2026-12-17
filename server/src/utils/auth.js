import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { env } from '../config/env.js';

const scryptAsync = promisify(crypto.scrypt);
const SCRYPT_KEYLEN = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 };

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await scryptAsync(password, salt, SCRYPT_KEYLEN, SCRYPT_OPTIONS);
  return `scrypt:${salt}:${derivedKey.toString('hex')}`;
}

export async function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.startsWith('scrypt:')) {
    return false;
  }

  const parts = storedHash.split(':');
  if (parts.length !== 3) {
    return false;
  }

  const [, salt, originalKeyHex] = parts;
  if (!salt || !originalKeyHex) {
    return false;
  }

  const originalKeyBuffer = Buffer.from(originalKeyHex, 'hex');
  const derivedKey = await scryptAsync(
    password,
    salt,
    originalKeyBuffer.length,
    SCRYPT_OPTIONS
  );

  if (derivedKey.length !== originalKeyBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(derivedKey, originalKeyBuffer);
}

function encodeBase64Url(input) {
  const json = typeof input === 'string' ? input : JSON.stringify(input);
  return Buffer.from(json, 'utf8').toString('base64url');
}

function decodeBase64Url(segment) {
  const decoded = Buffer.from(segment, 'base64url').toString('utf8');
  return JSON.parse(decoded);
}

export function formatExpiresIn(seconds) {
  if (seconds % 3600 === 0) {
    return `${seconds / 3600}h`;
  }
  if (seconds % 60 === 0) {
    return `${seconds / 60}m`;
  }
  return `${seconds}s`;
}

export function signJwt(payload, options = {}) {
  const expiresSeconds =
    Number.isFinite(options.expiresSeconds) && options.expiresSeconds > 0
      ? options.expiresSeconds
      : Number.isFinite(env.jwtExpiresSeconds) && env.jwtExpiresSeconds > 0
        ? env.jwtExpiresSeconds
        : 86400;

  const secret = options.secret || env.jwtSecret;
  const nowSec = Math.floor(Date.now() / 1000);
  const jti = crypto.randomUUID();

  const header = { alg: 'HS256', typ: 'JWT' };
  const claims = {
    ...payload,
    jti,
    iat: nowSec,
    exp: nowSec + expiresSeconds,
  };

  const encodedHeader = encodeBase64Url(header);
  const encodedPayload = encodeBase64Url(claims);
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  const signature = crypto
    .createHmac('sha256', secret)
    .update(signingInput)
    .digest('base64url');

  return {
    token: `${signingInput}.${signature}`,
    jti,
    iat: claims.iat,
    exp: claims.exp,
    expiresIn: formatExpiresIn(expiresSeconds),
  };
}

export function verifyJwt(token, options = {}) {
  if (typeof token !== 'string') {
    throw new Error('Token tidak valid');
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Format token JWT tidak valid');
  }

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  if (!encodedHeader || !encodedPayload || !encodedSignature) {
    throw new Error('Segmen token JWT tidak lengkap');
  }

  let header;
  let payload;
  try {
    header = decodeBase64Url(encodedHeader);
    payload = decodeBase64Url(encodedPayload);
  } catch {
    throw new Error('Payload token JWT rusak');
  }

  if (header?.alg !== 'HS256' || header?.typ !== 'JWT') {
    throw new Error('Algoritma JWT tidak didukung');
  }

  const secret = options.secret || env.jwtSecret;
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(signingInput)
    .digest();

  const actualSignature = Buffer.from(encodedSignature, 'base64url');
  if (
    actualSignature.length !== expectedSignature.length ||
    !crypto.timingSafeEqual(actualSignature, expectedSignature)
  ) {
    throw new Error('Tanda tangan JWT tidak valid');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload?.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Token JWT sudah kedaluwarsa');
  }

  return payload;
}
