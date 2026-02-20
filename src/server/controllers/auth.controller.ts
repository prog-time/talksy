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

const telegramRedirect = async (
  _req: FastifyRequest,
  reply: FastifyReply,
): Promise<void> => {
  const { TELEGRAM_BOT_TOKEN, TELEGRAM_BOT_USERNAME } = env;
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_BOT_USERNAME) {
    reply.status(501).send({ error: { message: 'Telegram auth is not configured' } });
    return;
  }

  // Serve an HTML page with the Telegram Login Widget embedded.
  // This avoids redirecting the popup to oauth.telegram.org, which sends
  // Cross-Origin-Opener-Policy: same-origin headers that sever window.opener,
  // making postMessage to the widget impossible.
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Login with Telegram</title>
  <style>
    body { display:flex; justify-content:center; align-items:center; height:100vh; margin:0; font-family:sans-serif; background:#f5f5f5; }
    .container { text-align:center; }
    h2 { color:#333; margin-bottom:24px; font-size:18px; }
    .status { color:#666; margin-top:16px; font-size:14px; }
  </style>
</head>
<body>
  <div class="container">
    <h2>Login with Telegram</h2>
    <script
      async
      src="https://telegram.org/js/telegram-widget.js?22"
      data-telegram-login="${TELEGRAM_BOT_USERNAME}"
      data-size="large"
      data-onauth="onTelegramAuth(user)"
      data-request-access="write">
    </script>
    <p class="status" id="status"></p>
  </div>
  <script>
    function onTelegramAuth(user) {
      document.getElementById('status').textContent = 'Authorizing\u2026';
      fetch('/api/auth/telegram/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user)
      })
      .then(function(r) { return r.json(); })
      .then(function(data) {
        if (data.data && data.data.accessToken) {
          window.opener && window.opener.postMessage({
            type: 'TALKSY_AUTH',
            payload: { accessToken: data.data.accessToken, refreshToken: data.data.refreshToken }
          }, '*');
        } else {
          var msg = (data.error && data.error.message) || 'Authentication failed';
          window.opener && window.opener.postMessage({ type: 'TALKSY_AUTH_ERROR', payload: msg }, '*');
        }
        window.close();
      })
      .catch(function() {
        window.opener && window.opener.postMessage({ type: 'TALKSY_AUTH_ERROR', payload: 'Authentication failed' }, '*');
        window.close();
      });
    }
  </script>
</body>
</html>`;

  reply.type('text/html').send(html);
};

interface TelegramVerifyBody {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

const telegramVerify = async (
  req: FastifyRequest<{ Body: TelegramVerifyBody }>,
  reply: FastifyReply,
): Promise<void> => {
  const { id, first_name, last_name, username, photo_url, auth_date, hash } = req.body;

  try {
    const data: TelegramAuthData = {
      id: String(id),
      firstName: first_name,
      lastName: last_name || undefined,
      username: username || undefined,
      photoUrl: photo_url || undefined,
      authDate: auth_date,
      hash,
    };

    const tokens = await authService.loginWithTelegram(data);
    reply.send({ data: tokens });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Telegram login failed';
    reply.status(401).send({ error: { message } });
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

export const authController = { register, login, githubRedirect, githubCallback, telegramRedirect, telegramVerify, vkRedirect, vkCallback, getProviders };
