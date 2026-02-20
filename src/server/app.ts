import path from 'node:path';
import { fileURLToPath } from 'node:url';

import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';

import { env } from './config/env.js';
import { registerRateLimit } from './middleware/rate-limit.js';
import { avatarService } from './services/avatar.service.js';
import commentsRoutes from './routes/comments.js';
import authRoutes from './routes/auth.js';
import sitesRoutes from './routes/sites.js';
import healthRoutes from './routes/health.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const buildApp = async () => {
  await avatarService.ensureAvatarsDir();

  const app = Fastify({
    logger: {
      level: env.NODE_ENV === 'production' ? 'info' : 'debug',
    },
  });

  // CORS
  await app.register(cors, {
    origin: (origin, callback) => {
      if (!origin || env.CORS_ORIGINS.includes(origin)) {
        callback(null, true);
      } else {
        // Pass null (not an Error) to avoid triggering Fastify's error handler → 500
        callback(null, false);
      }
    },
    credentials: true,
  });

  // Rate limiting
  await registerRateLimit(app);

  // Static files — widget
  await app.register(fastifyStatic, {
    root: path.join(__dirname, '../../dist/widget'),
    prefix: '/widget/',
  });

  // Static files — public (widget-loader.js)
  await app.register(fastifyStatic, {
    root: path.join(__dirname, '../../public'),
    prefix: '/',
    decorateReply: false,
  });

  // Static files — user avatars (downloaded from OAuth providers)
  await app.register(fastifyStatic, {
    root: path.resolve('uploads/avatars'),
    prefix: '/uploads/avatars/',
    decorateReply: false,
  });

  // Routes
  await app.register(healthRoutes);
  await app.register(commentsRoutes);
  await app.register(authRoutes);
  await app.register(sitesRoutes);

  return app;
};
