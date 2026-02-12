import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const args = process.argv.slice(2);
  const flags: Record<string, string> = {};

  for (let i = 0; i < args.length; i += 2) {
    const key = args[i]?.replace('--', '');
    const value = args[i + 1];
    if (key && value) flags[key] = value;
  }

  if (!flags.slug || !flags.name || !flags.domain) {
    console.error('Usage: tsx scripts/create-site.ts --slug blog --name "My Blog" --domain blog.example.com');
    process.exit(1);
  }

  const site = await prisma.site.create({
    data: {
      slug: flags.slug,
      name: flags.name,
      domain: flags.domain,
    },
  });

  console.log(`Site created:`);
  console.log(`  ID:     ${site.id}`);
  console.log(`  Slug:   ${site.slug}`);
  console.log(`  Name:   ${site.name}`);
  console.log(`  Domain: ${site.domain}`);
  console.log('');
  console.log(`Add to your website:`);
  console.log(`  <script src="https://${site.domain}/widget-loader.js" data-site="${site.slug}"></script>`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
