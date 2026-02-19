import { authController } from '../controllers/auth.controller.js';
import { authRateLimitConfig } from '../middleware/rate-limit.js';

import type { FastifyInstance } from 'fastify';

const registerSchema = {
  body: {
    type: 'object',
    required: ['email', 'password', 'displayName'],
    properties: {
      email: { type: 'string', format: 'email' },
      password: { type: 'string', minLength: 8, maxLength: 128 },
      displayName: { type: 'string', minLength: 1, maxLength: 100 },
    },
    additionalProperties: false,
  },
};

const loginSchema = {
  body: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email: { type: 'string', format: 'email' },
      password: { type: 'string', minLength: 1 },
    },
    additionalProperties: false,
  },
};

export default async function authRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.post('/api/auth/register', {
    schema: registerSchema,
    config: authRateLimitConfig,
  }, authController.register);

  fastify.post('/api/auth/login', {
    schema: loginSchema,
    config: authRateLimitConfig,
  }, authController.login);

  fastify.get('/api/auth/github', {
    config: authRateLimitConfig,
  }, authController.githubRedirect);

  fastify.get('/api/auth/github/callback', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          code: { type: 'string' },
          state: { type: 'string' },
        },
        additionalProperties: false,
      },
    },
  }, authController.githubCallback);

  fastify.get('/api/auth/telegram', {
    config: authRateLimitConfig,
  }, authController.telegramRedirect);

  fastify.get('/api/auth/telegram/callback', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          first_name: { type: 'string' },
          last_name: { type: 'string' },
          username: { type: 'string' },
          photo_url: { type: 'string' },
          auth_date: { type: 'string' },
          hash: { type: 'string' },
        },
        additionalProperties: false,
      },
    },
  }, authController.telegramCallback);

  fastify.get('/api/auth/vk', {
    config: authRateLimitConfig,
  }, authController.vkRedirect);

  fastify.get('/api/auth/providers', authController.getProviders);

  fastify.get('/api/auth/vk/callback', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          code: { type: 'string' },
          state: { type: 'string' },
        },
        additionalProperties: false,
      },
    },
  }, authController.vkCallback);
}
