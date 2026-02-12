import { verifyAccessToken } from '../utils/jwt.js';

import type { FastifyRequest, FastifyReply } from 'fastify';

export const authMiddleware = async (
  req: FastifyRequest,
  reply: FastifyReply,
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    reply.status(401).send({ error: { message: 'Missing or invalid token' } });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
  } catch {
    reply.status(401).send({ error: { message: 'Invalid or expired token' } });
  }
};
