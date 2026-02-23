import { sitesService } from '../services/sites.service.js';
import { env } from '../config/env.js';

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

  // In production, validate that the requesting origin matches the site's registered domain.
  // This prevents one domain from loading another site's comments by guessing its slug.
  if (env.NODE_ENV === 'production') {
    const origin = req.headers.origin;
    if (origin) {
      try {
        const requestHost = new URL(origin).hostname;
        if (requestHost !== site.domain) {
          req.log.warn({ requestHost, siteDomain: site.domain, slug: req.params.slug }, 'Sites: domain mismatch');
          reply.status(403).send({ error: { message: 'Domain mismatch' } });
          return;
        }
      } catch {
        reply.status(403).send({ error: { message: 'Invalid origin' } });
        return;
      }
    }
  }

  reply.send({ data: { id: site.id, slug: site.slug, name: site.name } });
};

export const sitesController = { getBySlug };
