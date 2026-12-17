const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const RAW_SENSITIVE_KEYS = new Set([
  'password',
  'currentPassword',
  'newPassword',
  'confirmNewPassword',
]);

function sanitizeString(value) {
  return value
    .replace(/\0/g, '')
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<\/?[^>]+(>|$)/g, '')
    .trim();
}

export function sanitizeValue(value, key = '') {
  if (typeof value === 'string') {
    if (RAW_SENSITIVE_KEYS.has(key)) {
      return value.replace(/\0/g, '');
    }
    return sanitizeString(value);
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }

  if (value !== null && typeof value === 'object') {
    const cleanObj = {};
    for (const [k, v] of Object.entries(value)) {
      if (DANGEROUS_KEYS.has(k)) {
        continue;
      }
      cleanObj[k] = sanitizeValue(v, k);
    }
    return cleanObj;
  }

  return value;
}

function sanitizeObjectInPlace(target) {
  if (!target || typeof target !== 'object') {
    return;
  }

  for (const key of Object.keys(target)) {
    if (DANGEROUS_KEYS.has(key)) {
      delete target[key];
      continue;
    }
    target[key] = sanitizeValue(target[key], key);
  }
}

export function sanitizeInput(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }

  // Di Express 5, req.query bersifat read-only getter sehingga harus disanitasi in-place.
  if (req.query && typeof req.query === 'object') {
    sanitizeObjectInPlace(req.query);
  }

  if (req.params && typeof req.params === 'object') {
    sanitizeObjectInPlace(req.params);
  }

  next();
}

export default sanitizeInput;
