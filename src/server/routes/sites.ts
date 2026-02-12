import { sitesController } from '../controllers/sites.controller.js';

import type { FastifyInstance } from 'fastify';

export default async function sitesRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.get('/api/sites/:slug', sitesController.getBySlug);
}
