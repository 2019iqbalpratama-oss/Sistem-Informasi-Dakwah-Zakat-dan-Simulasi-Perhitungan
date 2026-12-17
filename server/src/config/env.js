import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '../../.env');

dotenv.config({ path: envPath });

export const env = {
  port: Number.parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || '',
  databaseSsl: process.env.DATABASE_SSL === 'true',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  rateLimitMax: Number.parseInt(process.env.RATE_LIMIT_MAX || '120', 10),
  calcRateLimitMax: Number.parseInt(process.env.CALC_RATE_LIMIT_MAX || '60', 10),
  jwtSecret: process.env.JWT_SECRET || 'dev_sakinah_zakat_jwt_secret_key_change_in_production',
  jwtExpiresSeconds: Number.parseInt(process.env.JWT_EXPIRES_SECONDS || '86400', 10),
};
