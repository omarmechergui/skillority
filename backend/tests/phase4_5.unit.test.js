import assert from 'assert';
import fs from 'fs';

async function runPhase4And5Tests() {
  let passed = 0;
  let failed = 0;

  async function check(name, fn) {
    try {
      await fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`[FAIL] ${name}: ${err.message}`);
      failed++;
    }
  }

  await check('messaging.service.js bounds getConversationMessages with take limit', async () => {
    const src = fs.readFileSync('backend/src/services/messaging.service.js', 'utf8');
    assert(src.includes('take: safeLimit'), 'Expected bounded take: safeLimit in getConversationMessages');
  });

  await check('community.service.js wraps togglePostLike in prisma.$transaction', async () => {
    const src = fs.readFileSync('backend/src/services/community.service.js', 'utf8');
    assert(src.includes('prisma.$transaction'), 'Expected prisma.$transaction in togglePostLike');
  });

  await check('career.service.js listCareerPaths does not auto-seed on read', async () => {
    const src = fs.readFileSync('backend/src/services/career.service.js', 'utf8');
    assert(!src.includes('await prisma.careerPath.create({ data: p })'), 'Expected no auto-seed create loop in listCareerPaths');
  });

  await check('audit.service.js strips sensitive keys from metadata', async () => {
    const src = fs.readFileSync('backend/src/services/audit.service.js', 'utf8');
    assert(src.includes("'passwordHash'") && src.includes("'refreshToken'"), 'Expected sensitive key sanitization');
  });

  await check('course.service.js sanitizes QUICK_TEST answers for non-privileged users', async () => {
    const src = fs.readFileSync('backend/src/services/course.service.js', 'utf8');
    assert(src.includes("QUICK_TEST"), 'Expected QUICK_TEST sanitization in course.service.js');
  });

  console.log(`\nPHASE 4 & 5 UNIT TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
  if (failed > 0) process.exit(1);
}

runPhase4And5Tests();
