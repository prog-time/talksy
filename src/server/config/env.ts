import 'dotenv/config';

interface Env {
  DATABASE_URL: string;
  JWT_SECRET: string;
  PORT: number;
  NODE_ENV: 'development' | 'production';
  CORS_ORIGINS: string[];
  APP_URL?: string;
  SUPERADMIN_EMAIL?: string;
  SUPERADMIN_PASSWORD?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_BOT_USERNAME?: string;
  VK_CLIENT_ID?: string;
  VK_CLIENT_SECRET?: string;
}

const parseEnv = (): Env => {
  const { DATABASE_URL, JWT_SECRET, PORT, NODE_ENV, CORS_ORIGINS, APP_URL, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD, TELEGRAM_BOT_TOKEN, TELEGRAM_BOT_USERNAME, VK_CLIENT_ID, VK_CLIENT_SECRET } = process.env;

  if (!DATABASE_URL) throw new Error('DATABASE_URL is required');
  if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters');
  }

  return {
    DATABASE_URL,
    JWT_SECRET,
    PORT: Number(PORT) || 3000,
    NODE_ENV: NODE_ENV === 'production' ? 'production' : 'development',
    CORS_ORIGINS: CORS_ORIGINS?.split(',').map((s) => s.trim()) || [],
    APP_URL: APP_URL || undefined,
    SUPERADMIN_EMAIL: SUPERADMIN_EMAIL || undefined,
    SUPERADMIN_PASSWORD: SUPERADMIN_PASSWORD || undefined,
    TELEGRAM_BOT_TOKEN: TELEGRAM_BOT_TOKEN || undefined,
    TELEGRAM_BOT_USERNAME: TELEGRAM_BOT_USERNAME || undefined,
    VK_CLIENT_ID: VK_CLIENT_ID || undefined,
    VK_CLIENT_SECRET: VK_CLIENT_SECRET || undefined,
  };
};

export const env = parseEnv();
