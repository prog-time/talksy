import { authService } from '../services/auth.service.js';
import { env } from '../config/env.js';

import type { FastifyRequest, FastifyReply } from 'fastify';
import type { RegisterDto, LoginDto } from '../types.js';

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

export const authController = { register, login, githubRedirect, githubCallback };
