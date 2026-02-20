import crypto from 'node:crypto';

import bcrypt from 'bcryptjs';

import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { signAccessToken, signRefreshToken } from '../utils/jwt.js';
import { avatarService } from './avatar.service.js';

import type { RegisterDto, AuthTokens, GitHubUserProfile, TelegramAuthData, VKUserProfile } from '../types.js';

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
  if (!user || !user.passwordHash) throw new Error('Invalid credentials');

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

const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';
const GITHUB_USER_URL = 'https://api.github.com/user';
const GITHUB_EMAILS_URL = 'https://api.github.com/user/emails';

const exchangeGitHubCode = async (code: string): Promise<GitHubUserProfile> => {
  const { GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET } = env;
  if (!GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET) {
    throw new Error('GitHub OAuth is not configured');
  }

  const tokenRes = await fetch(GITHUB_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      client_id: GITHUB_CLIENT_ID,
      client_secret: GITHUB_CLIENT_SECRET,
      code,
    }),
  });

  const tokenData = (await tokenRes.json()) as Record<string, unknown>;
  if (typeof tokenData.access_token !== 'string') {
    throw new Error('Failed to exchange GitHub code');
  }

  const ghToken = tokenData.access_token as string;
  const authHeaders = { Authorization: `Bearer ${ghToken}`, Accept: 'application/json' };

  const userRes = await fetch(GITHUB_USER_URL, { headers: authHeaders });
  const userData = (await userRes.json()) as Record<string, unknown>;

  let email = typeof userData.email === 'string' ? userData.email : '';

  // If email is private, fetch from /user/emails
  if (!email) {
    const emailsRes = await fetch(GITHUB_EMAILS_URL, { headers: authHeaders });
    const emails = (await emailsRes.json()) as Array<{ email: string; primary: boolean; verified: boolean }>;
    const primary = emails.find((e) => e.primary && e.verified);
    if (primary) email = primary.email;
  }

  if (!email) throw new Error('Could not retrieve email from GitHub');

  return {
    githubId: String(userData.id),
    email,
    displayName: (userData.name as string) || (userData.login as string) || 'GitHub User',
    avatarUrl: typeof userData.avatar_url === 'string' ? userData.avatar_url : null,
  };
};

const loginWithGitHub = async (profile: GitHubUserProfile): Promise<AuthTokens> => {
  // Try to find by githubId first, then by email
  let user = await prisma.user.findUnique({ where: { githubId: profile.githubId } });

  if (!user) {
    user = await prisma.user.findUnique({ where: { email: profile.email } });

    if (user) {
      // Link existing email user to GitHub
      user = await prisma.user.update({
        where: { id: user.id },
        data: { githubId: profile.githubId },
      });
    } else {
      // Create new user
      user = await prisma.user.create({
        data: {
          email: profile.email,
          githubId: profile.githubId,
          displayName: profile.displayName,
        },
      });
    }
  }

  try {
    await avatarService.syncAvatar(user.id, user.externalAvatarUrl, user.avatarUrl, profile.avatarUrl);
  } catch {
    // avatar failure must not block auth
  }

  const accessToken = signAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });
  const refreshToken = signRefreshToken({ userId: user.id });

  return { accessToken, refreshToken };
};

const MAX_AUTH_AGE_SECONDS = 300; // 5 minutes

const verifyTelegramAuth = (data: TelegramAuthData): void => {
  const { TELEGRAM_BOT_TOKEN } = env;
  if (!TELEGRAM_BOT_TOKEN) {
    throw new Error('Telegram auth is not configured');
  }

  // Check auth_date freshness
  const now = Math.floor(Date.now() / 1000);
  if (now - data.authDate > MAX_AUTH_AGE_SECONDS) {
    throw new Error('Telegram auth data is expired');
  }

  // Build data_check_string: sort fields alphabetically (excluding hash), join as key=value\n
  const checkFields: Record<string, string> = {
    id: data.id,
    first_name: data.firstName,
    auth_date: String(data.authDate),
  };
  if (data.lastName) checkFields.last_name = data.lastName;
  if (data.username) checkFields.username = data.username;
  if (data.photoUrl) checkFields.photo_url = data.photoUrl;

  const dataCheckString = Object.keys(checkFields)
    .sort()
    .map((key) => `${key}=${checkFields[key]}`)
    .join('\n');

  // secret_key = SHA256(bot_token)
  const secretKey = crypto.createHash('sha256').update(TELEGRAM_BOT_TOKEN).digest();

  // HMAC-SHA256(data_check_string, secret_key)
  const hmac = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  if (hmac !== data.hash) {
    throw new Error('Telegram auth data verification failed');
  }
};

const loginWithTelegram = async (data: TelegramAuthData): Promise<AuthTokens> => {
  verifyTelegramAuth(data);

  let user = await prisma.user.findUnique({ where: { telegramId: data.id } });

  if (!user) {
    const displayName = [data.firstName, data.lastName].filter(Boolean).join(' ') || data.username || 'Telegram User';
    const placeholderEmail = `${data.id}@telegram.talksy`;

    user = await prisma.user.create({
      data: {
        email: placeholderEmail,
        telegramId: data.id,
        displayName,
      },
    });
  }

  try {
    await avatarService.syncAvatar(user.id, user.externalAvatarUrl, user.avatarUrl, data.photoUrl ?? null);
  } catch {
    // avatar failure must not block auth
  }

  const accessToken = signAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });
  const refreshToken = signRefreshToken({ userId: user.id });

  return { accessToken, refreshToken };
};

const VK_TOKEN_URL = 'https://oauth.vk.com/access_token';
const VK_API_URL = 'https://api.vk.com/method/users.get';
const VK_API_VERSION = '5.131';

const exchangeVKCode = async (code: string, redirectUri: string): Promise<VKUserProfile> => {
  const { VK_CLIENT_ID, VK_CLIENT_SECRET } = env;
  if (!VK_CLIENT_ID || !VK_CLIENT_SECRET) {
    throw new Error('VK OAuth is not configured');
  }

  const tokenParams = new URLSearchParams({
    client_id: VK_CLIENT_ID,
    client_secret: VK_CLIENT_SECRET,
    redirect_uri: redirectUri,
    code,
    v: VK_API_VERSION,
  });

  const tokenRes = await fetch(`${VK_TOKEN_URL}?${tokenParams.toString()}`);
  const tokenData = (await tokenRes.json()) as Record<string, unknown>;

  if (typeof tokenData.access_token !== 'string') {
    throw new Error('Failed to exchange VK code');
  }

  const accessToken = tokenData.access_token as string;
  const userId = String(tokenData.user_id);
  const email = typeof tokenData.email === 'string' ? tokenData.email : '';

  const userParams = new URLSearchParams({
    user_ids: userId,
    fields: 'photo_200,first_name,last_name',
    access_token: accessToken,
    v: VK_API_VERSION,
  });

  const userRes = await fetch(`${VK_API_URL}?${userParams.toString()}`);
  const userData = (await userRes.json()) as { response?: Array<Record<string, unknown>> };

  const profile = userData.response?.[0];
  const firstName = typeof profile?.first_name === 'string' ? profile.first_name : '';
  const lastName = typeof profile?.last_name === 'string' ? profile.last_name : '';
  const displayName = [firstName, lastName].filter(Boolean).join(' ') || 'VK User';
  const avatarUrl = typeof profile?.photo_200 === 'string' ? profile.photo_200 : null;

  return {
    vkId: userId,
    email: email || `${userId}@vk.talksy`,
    displayName,
    avatarUrl,
  };
};

const loginWithVK = async (profile: VKUserProfile): Promise<AuthTokens> => {
  let user = await prisma.user.findUnique({ where: { vkId: profile.vkId } });

  if (!user) {
    user = await prisma.user.findUnique({ where: { email: profile.email } });

    if (user) {
      // Link existing email user to VK
      user = await prisma.user.update({
        where: { id: user.id },
        data: { vkId: profile.vkId },
      });
    } else {
      // Create new user
      user = await prisma.user.create({
        data: {
          email: profile.email,
          vkId: profile.vkId,
          displayName: profile.displayName,
        },
      });
    }
  }

  try {
    await avatarService.syncAvatar(user.id, user.externalAvatarUrl, user.avatarUrl, profile.avatarUrl);
  } catch {
    // avatar failure must not block auth
  }

  const accessToken = signAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });
  const refreshToken = signRefreshToken({ userId: user.id });

  return { accessToken, refreshToken };
};

export const authService = { register, login, ensureSuperadmin, exchangeGitHubCode, loginWithGitHub, verifyTelegramAuth, loginWithTelegram, exchangeVKCode, loginWithVK };
