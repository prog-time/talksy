import { verifyAccessToken } from '../utils/jwt.js';

import type { FastifyRequest } from 'fastify';

export const optionalAuthMiddleware = async (req: FastifyRequest): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) return;

  try {
    req.user = verifyAccessToken(authHeader.slice(7));
  } catch {
    // Invalid token — continue as anonymous
  }
};
