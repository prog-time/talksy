import { authService } from '../services/auth.service.js';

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

export const authController = { register, login };
