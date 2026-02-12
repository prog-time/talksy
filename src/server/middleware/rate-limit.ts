import type { FastifyInstance } from 'fastify';

export const registerRateLimit = async (fastify: FastifyInstance): Promise<void> => {
  const { default: rateLimit } = await import('@fastify/rate-limit');

  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });
};

export const authRateLimitConfig = {
  rateLimit: {
    max: 10,
    timeWindow: '1 minute',
  },
};
