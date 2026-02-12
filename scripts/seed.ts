import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create test site
  const site = await prisma.site.upsert({
    where: { slug: 'demo' },
    update: {},
    create: {
      slug: 'demo',
      name: 'Demo Site',
      domain: 'localhost',
    },
  });
  console.log(`Site created: ${site.slug} (${site.id})`);

  // Create test user
  const passwordHash = await bcrypt.hash('password123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      passwordHash,
      displayName: 'Demo User',
    },
  });
  console.log(`User created: ${user.email} (${user.id})`);

  // Create test comments
  const comment1 = await prisma.comment.create({
    data: {
      body: 'This is the first comment!',
      siteId: site.id,
      userId: user.id,
    },
  });

  await prisma.comment.create({
    data: {
      body: 'This is a reply to the first comment.',
      siteId: site.id,
      userId: user.id,
      parentId: comment1.id,
    },
  });

  await prisma.comment.create({
    data: {
      body: 'Another top-level comment.',
      siteId: site.id,
      userId: user.id,
    },
  });

  console.log('3 test comments created');
  console.log('Seed complete!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
