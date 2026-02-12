import type { JwtPayload } from './types.js';

declare module 'fastify' {
  interface FastifyRequest {
    user: JwtPayload;
  }
}
