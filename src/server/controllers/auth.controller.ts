import { authService } from '../services/auth.service.js';
import { env } from '../config/env.js';

import type { FastifyRequest, FastifyReply } from 'fastify';
import type { RegisterDto, LoginDto, TelegramAuthData } from '../types.js';

const register = async (
  req: FastifyRequest<{ Body: RegisterDto }>,
  reply: FastifyReply,
): Promise<void> => {
  try {
    const user = await authService.register(req.body);
    reply.status(201).send({ data: { userId: user.id } });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Registration failed';
    reply.status(400).send({ error: { message } });
  }
};

const login = async (
  req: FastifyRequest<{ Body: LoginDto }>,
  reply: FastifyReply,
): Promise<void> => {
  try {
    const tokens = await authService.login(req.body.email, req.body.password);
    reply.send({ data: tokens });
  } catch {
    reply.status(401).send({ error: { message: 'Invalid credentials' } });
  }
};

const githubRedirect = async (
  req: FastifyRequest,
  reply: FastifyReply,
): Promise<void> => {
  const { GITHUB_CLIENT_ID } = env;
  if (!GITHUB_CLIENT_ID) {
    reply.status(501).send({ error: { message: 'GitHub OAuth is not configured' } });
    return;
  }

  const protocol = req.headers['x-forwarded-proto'] || 'http';
  const host = req.headers['x-forwarded-host'] || req.hostname;
  const redirectUri = `${protocol}://${host}/api/auth/github/callback`;

  const params = new URLSearchParams({
    client_id: GITHUB_CLIENT_ID,
    redirect_uri: redirectUri,
    scope: 'read:user user:email',
  });

  reply.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
};

const callbackHtml = (script: string): string => `
<!DOCTYPE html>
<html>
<head><title>Talksy Auth</title></head>
<body>
<script>${script}</script>
</body>
</html>`;

const githubCallback = async (
  req: FastifyRequest<{ Querystring: { code?: string } }>,
  reply: FastifyReply,
): Promise<void> => {
  const { code } = req.query;

  if (!code) {
    reply.type('text/html').send(callbackHtml(`
      window.opener && window.opener.postMessage({ type: 'TALKSY_AUTH_ERROR', payload: 'Missing authorization code' }, '*');
      window.close();
    `));
    return;
  }

  try {
    const profile = await authService.exchangeGitHubCode(code);
    const tokens = await authService.loginWithGitHub(profile);

    reply.type('text/html').send(callbackHtml(`
      window.opener && window.opener.postMessage({
        type: 'TALKSY_AUTH',
        payload: { accessToken: ${JSON.stringify(tokens.accessToken)}, refreshToken: ${JSON.stringify(tokens.refreshToken)} }
      }, '*');
      window.close();
    `));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'GitHub login failed';
    reply.type('text/html').send(callbackHtml(`
      window.opener && window.opener.postMessage({ type: 'TALKSY_AUTH_ERROR', payload: ${JSON.stringify(message)} }, '*');
      window.close();
    `));
  }
};

interface TelegramCallbackQuery {
  id: string;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: string;
  hash: string;
}

const telegramRedirect = async (
  req: FastifyRequest,
  reply: FastifyReply,
): Promise<void> => {
  const { TELEGRAM_BOT_TOKEN } = env;
  if (!TELEGRAM_BOT_TOKEN) {
    reply.status(501).send({ error: { message: 'Telegram auth is not configured' } });
    return;
  }

  const botId = TELEGRAM_BOT_TOKEN.split(':')[0];
  const protocol = req.headers['x-forwarded-proto'] || 'http';
  const host = req.headers['x-forwarded-host'] || req.hostname;
  const returnTo = `${protocol}://${host}/api/auth/telegram/callback`;

  const params = new URLSearchParams({
    bot_id: botId,
    origin: `${protocol}://${host}`,
    request_access: 'write',
    return_to: returnTo,
  });

  reply.redirect(`https://oauth.telegram.org/auth?${params.toString()}`);
};

const telegramCallback = async (
  req: FastifyRequest<{ Querystring: TelegramCallbackQuery }>,
  reply: FastifyReply,
): Promise<void> => {
  const { id, first_name, last_name, username, photo_url, auth_date, hash } = req.query;

  if (!id || !hash) {
    reply.type('text/html').send(callbackHtml(`
      window.opener && window.opener.postMessage({ type: 'TALKSY_AUTH_ERROR', payload: 'Missing Telegram auth data' }, '*');
      window.close();
    `));
    return;
  }

  try {
    const data: TelegramAuthData = {
      id,
      firstName: first_name,
      lastName: last_name || undefined,
      username: username || undefined,
      photoUrl: photo_url || undefined,
      authDate: Number(auth_date),
      hash,
    };

    const tokens = await authService.loginWithTelegram(data);

    reply.type('text/html').send(callbackHtml(`
      window.opener && window.opener.postMessage({
        type: 'TALKSY_AUTH',
        payload: { accessToken: ${JSON.stringify(tokens.accessToken)}, refreshToken: ${JSON.stringify(tokens.refreshToken)} }
      }, '*');
      window.close();
    `));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Telegram login failed';
    reply.type('text/html').send(callbackHtml(`
      window.opener && window.opener.postMessage({ type: 'TALKSY_AUTH_ERROR', payload: ${JSON.stringify(message)} }, '*');
      window.close();
    `));
  }
};

const vkRedirect = async (
  req: FastifyRequest,
  reply: FastifyReply,
): Promise<void> => {
  const { VK_CLIENT_ID } = env;
  if (!VK_CLIENT_ID) {
    reply.status(501).send({ error: { message: 'VK OAuth is not configured' } });
    return;
  }

  const protocol = req.headers['x-forwarded-proto'] || 'http';
  const host = req.headers['x-forwarded-host'] || req.hostname;
  const redirectUri = `${protocol}://${host}/api/auth/vk/callback`;

  const params = new URLSearchParams({
    client_id: VK_CLIENT_ID,
    redirect_uri: redirectUri,
    scope: 'email',
    response_type: 'code',
    v: '5.131',
  });

  reply.redirect(`https://oauth.vk.com/authorize?${params.toString()}`);
};

const vkCallback = async (
  req: FastifyRequest<{ Querystring: { code?: string } }>,
  reply: FastifyReply,
): Promise<void> => {
  const { code } = req.query;

  if (!code) {
    reply.type('text/html').send(callbackHtml(`
      window.opener && window.opener.postMessage({ type: 'TALKSY_AUTH_ERROR', payload: 'Missing authorization code' }, '*');
      window.close();
    `));
    return;
  }

  try {
    const protocol = req.headers['x-forwarded-proto'] || 'http';
    const host = req.headers['x-forwarded-host'] || req.hostname;
    const redirectUri = `${protocol}://${host}/api/auth/vk/callback`;

    const profile = await authService.exchangeVKCode(code, redirectUri);
    const tokens = await authService.loginWithVK(profile);

    reply.type('text/html').send(callbackHtml(`
      window.opener && window.opener.postMessage({
        type: 'TALKSY_AUTH',
        payload: { accessToken: ${JSON.stringify(tokens.accessToken)}, refreshToken: ${JSON.stringify(tokens.refreshToken)} }
      }, '*');
      window.close();
    `));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'VK login failed';
    reply.type('text/html').send(callbackHtml(`
      window.opener && window.opener.postMessage({ type: 'TALKSY_AUTH_ERROR', payload: ${JSON.stringify(message)} }, '*');
      window.close();
    `));
  }
};

const getProviders = async (
  _req: FastifyRequest,
  reply: FastifyReply,
): Promise<void> => {
  reply.send({
    data: {
      github: !!(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
      telegram: !!env.TELEGRAM_BOT_TOKEN,
      vk: !!(env.VK_CLIENT_ID && env.VK_CLIENT_SECRET),
    },
  });
};

export const authController = { register, login, githubRedirect, githubCallback, telegramRedirect, telegramCallback, vkRedirect, vkCallback, getProviders };
