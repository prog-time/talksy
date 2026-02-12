import 'dotenv/config';

interface Env {
  DATABASE_URL: string;
  JWT_SECRET: string;
  PORT: number;
  NODE_ENV: 'development' | 'production';
  CORS_ORIGINS: string[];
  SUPERADMIN_EMAIL?: string;
  SUPERADMIN_PASSWORD?: string;
}

const parseEnv = (): Env => {
  const { DATABASE_URL, JWT_SECRET, PORT, NODE_ENV, CORS_ORIGINS, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD } = process.env;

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
    SUPERADMIN_EMAIL: SUPERADMIN_EMAIL || undefined,
    SUPERADMIN_PASSWORD: SUPERADMIN_PASSWORD || undefined,
  };
};

export const env = parseEnv();
