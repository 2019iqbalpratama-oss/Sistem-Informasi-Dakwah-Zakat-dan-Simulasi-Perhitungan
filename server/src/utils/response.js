/**
 * Helper respons JSON standar Sakinah Zakat.
 * Seluruh endpoint /api/v1 wajib mengembalikan hanya 3 properti top-level:
 * { success: boolean, message: string, data: object | null }
 */

export function sendSuccess(res, message, data = null, statusCode = 200) {
  const normalizedData =
    data !== null && typeof data === 'object' ? data : null;

  return res.status(statusCode).json({
    success: true,
    message: String(message),
    data: normalizedData,
  });
}

export function sendError(res, message, statusCode = 500, data = null) {
  const normalizedData =
    data !== null && typeof data === 'object' ? data : null;

  return res.status(statusCode).json({
    success: false,
    message: String(message),
    data: normalizedData,
  });
}
