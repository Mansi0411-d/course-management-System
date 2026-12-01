import crypto from 'crypto';

const fallbackJwtSecret = crypto.randomBytes(32).toString('hex');

export const env = {
  PORT: Number(process.env.PORT) || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGO_URI: (process.env.MONGO_URI || '').trim(),
  JWT_SECRET: (process.env.JWT_SECRET || '').trim() || fallbackJwtSecret,
  ADMIN_EMAIL: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  ADMIN_PASSCODE: (process.env.ADMIN_PASSCODE || '').trim(),
  APP_URL: (process.env.APP_URL || '').trim(),
};
