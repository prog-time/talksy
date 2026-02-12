import { prisma } from '../config/prisma.js';

const getBySlug = async (slug: string) => {
  return prisma.site.findUnique({
    where: { slug },
    select: { id: true, slug: true, name: true, domain: true, settings: true },
  });
};

export const sitesService = { getBySlug };
