import bcrypt from 'bcryptjs';

import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { signAccessToken, signRefreshToken } from '../utils/jwt.js';

import type { RegisterDto, AuthTokens } from '../types.js';

const SALT_ROUNDS = 12;

const register = async (data: RegisterDto) => {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new Error('Email already registered');

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      displayName: data.displayName,
    },
  });

  return { id: user.id, email: user.email };
};

const login = async (email: string, password: string): Promise<AuthTokens> => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error('Invalid credentials');

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new Error('Invalid credentials');

  const accessToken = signAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });
  const refreshToken = signRefreshToken({ userId: user.id });

  return { accessToken, refreshToken };
};

const ensureSuperadmin = async () => {
  const { SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD } = env;
  if (!SUPERADMIN_EMAIL || !SUPERADMIN_PASSWORD) return;

  const passwordHash = await bcrypt.hash(SUPERADMIN_PASSWORD, SALT_ROUNDS);

  await prisma.user.upsert({
    where: { email: SUPERADMIN_EMAIL },
    update: { passwordHash, role: 'ADMIN', displayName: 'Admin' },
    create: {
      email: SUPERADMIN_EMAIL,
      passwordHash,
      displayName: 'Admin',
      role: 'ADMIN',
    },
  });
};

export const authService = { register, login, ensureSuperadmin };
