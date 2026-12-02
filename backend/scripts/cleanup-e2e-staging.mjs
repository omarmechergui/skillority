import prisma from '../src/config/database.js';

if (process.env.STAGING_ISOLATED !== 'true') {
  console.error('[CLEANUP GUARD] Refusing to run outside run-staging.mjs.');
  process.exit(1);
}

const deleted = await prisma.user.deleteMany({
  where: {
    email: { startsWith: 'e2e.unverified.' },
  },
});

console.log(`[STAGING CLEANUP] Removed ${deleted.count} temporary E2E user(s).`);
await prisma.$disconnect();
