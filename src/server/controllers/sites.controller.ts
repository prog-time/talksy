import { sitesService } from '../services/sites.service.js';

import type { FastifyRequest, FastifyReply } from 'fastify';

const getBySlug = async (
  req: FastifyRequest<{ Params: { slug: string } }>,
  reply: FastifyReply,
): Promise<void> => {
  const site = await sitesService.getBySlug(req.params.slug);

  if (!site) {
    reply.status(404).send({ error: { message: 'Site not found' } });
    return;
  }

  reply.send({ data: site });
};

export const sitesController = { getBySlug };
