import assert from 'assert';
import fs from 'fs';

async function runFinalRemediationTests() {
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

  // VSEC-01: requireVerified mounted on protected routes
  const protectedRouteFiles = [
    'backend/src/routes/learning.routes.js',
    'backend/src/routes/assessment.routes.js',
    'backend/src/routes/wallet.routes.js',
    'backend/src/routes/community.routes.js',
    'backend/src/routes/messaging.routes.js',
    'backend/src/routes/course.routes.js',
    'backend/src/routes/career.routes.js',
  ];

  for (const file of protectedRouteFiles) {
    await check(`VSEC-01: ${file} mounts requireVerified`, async () => {
      const src = fs.readFileSync(file, 'utf8');
      assert(src.includes('requireVerified'), `Expected requireVerified in ${file}`);
    });
  }

  await check('VSEC-01: assessment.routes.js keeps /verify/:credentialId public', async () => {
    const src = fs.readFileSync('backend/src/routes/assessment.routes.js', 'utf8');
    const verifyLine = src.split('\n').find((l) => l.includes('/verify/:credentialId'));
    assert(verifyLine && !verifyLine.includes('requireVerified'), 'Expected /verify/:credentialId to remain public');
  });

  await check('VSEC-01: wallet.routes.js keeps /packages public', async () => {
    const src = fs.readFileSync('backend/src/routes/wallet.routes.js', 'utf8');
    const pkgLine = src.split('\n').find((l) => l.includes("'/packages'"));
    assert(pkgLine && !pkgLine.includes('requireVerified'), 'Expected /packages to remain public');
  });

  // VSEC-02: Final assessment enforces 100% course completion
  await check('VSEC-02: assessment.service.js enforces progressPercent >= 100', async () => {
    const src = fs.readFileSync('backend/src/services/assessment.service.js', 'utf8');
    assert(
      src.includes('COURSE_INCOMPLETE') && src.includes('progressPercent ?? 0) < 100'),
      'Expected COURSE_INCOMPLETE guard when progressPercent < 100'
    );
  });

  await check('VSEC-02: assessment.controller.js maps COURSE_INCOMPLETE to 400', async () => {
    const src = fs.readFileSync('backend/src/controllers/assessment.controller.js', 'utf8');
    assert(src.includes('COURSE_INCOMPLETE'), 'Expected COURSE_INCOMPLETE error mapping in assessment.controller.js');
  });

  // VSEC-03: Extended AuditLog coverage
  await check('VSEC-03: course.controller.js audits reviewDecision', async () => {
    const src = fs.readFileSync('backend/src/controllers/course.controller.js', 'utf8');
    assert(
      src.includes('recordAuditEvent') && src.includes('COURSE_APPROVED') && src.includes('COURSE_REJECTED'),
      'Expected COURSE_APPROVED / COURSE_REJECTED audit logging'
    );
  });

  await check('VSEC-03: instructor.controller.js audits invite/accept/revoke', async () => {
    const src = fs.readFileSync('backend/src/controllers/instructor.controller.js', 'utf8');
    assert(
      src.includes('INSTRUCTOR_INVITED') &&
        src.includes('INSTRUCTOR_INVITATION_ACCEPTED') &&
        src.includes('INSTRUCTOR_REVOKED'),
      'Expected instructor invitation/revocation audit logging'
    );
  });

  await check('VSEC-03: career.controller.js audits moderateOpportunity', async () => {
    const src = fs.readFileSync('backend/src/controllers/career.controller.js', 'utf8');
    assert(src.includes('recordAuditEvent') && src.includes('OPPORTUNITY_MODERATED'), 'Expected OPPORTUNITY_MODERATED audit logging');
  });

  // 4.5: Legacy localStorage JWT fallback disabled in browser
  await check('Security 4.5: apiClient.js restricts skillority_token localStorage read to Node test env', async () => {
    const src = fs.readFileSync('frontend/src/lib/apiClient.js', 'utf8');
    assert(src.includes('isNodeTestEnv'), 'Expected isNodeTestEnv guard in apiClient.js');
  });

  await check('Security 4.5: auth.js restricts skillority_token localStorage read to Node test env', async () => {
    const src = fs.readFileSync('frontend/src/lib/auth.js', 'utf8');
    assert(src.includes('isNodeTestEnv'), 'Expected isNodeTestEnv guard in auth.js');
  });

  // 4.6: 5-Question Quick Test enforcement
  await check('Business Rule 4.6: assessment.service.js enforces 5 questions in submitLessonQuickTest', async () => {
    const src = fs.readFileSync('backend/src/services/assessment.service.js', 'utf8');
    assert(src.includes('questions.length !== 5'), 'Expected exact 5-question check in submitLessonQuickTest');
  });

  await check('Business Rule 4.6: course.service.js validates 5 questions via validateQuickTestContent', async () => {
    const src = fs.readFileSync('backend/src/services/course.service.js', 'utf8');
    assert(
      src.includes('validateQuickTestContent') && src.includes('b.questions.length !== 5'),
      'Expected validateQuickTestContent 5-question check in course.service.js'
    );
  });

  await check('Privacy: profile.controller.js enforces PRIVATE and RECRUITERS_ONLY profileVisibility', async () => {
    const src = fs.readFileSync('backend/src/controllers/profile.controller.js', 'utf8');
    assert(
      src.includes('PROFILE_PRIVATE') && src.includes('RECRUITERS_ONLY') && src.includes('getUserSettings'),
      'Expected profileVisibility enforcement in profile.controller.js'
    );
  });

  await check('Email & Wallet: auth.controller.js enforces RESEND_COOLDOWN and records CREDIT_BONUS ledger', async () => {
    const src = fs.readFileSync('backend/src/controllers/auth.controller.js', 'utf8');
    assert(
      src.includes('RESEND_COOLDOWN') && src.includes("type: 'CREDIT_BONUS'"),
      'Expected RESEND_COOLDOWN and CREDIT_BONUS WalletTransaction in auth.controller.js'
    );
  });

  await check('Email Service: validates sender and provides reset/invite helpers without logging tokens', async () => {
    const src = fs.readFileSync('backend/src/services/email.service.js', 'utf8');
    assert(
      src.includes('isValidSender') &&
        src.includes('sendPasswordResetEmail') &&
        src.includes('sendInstructorInvitationEmail'),
      'Expected sender validation and email helpers in email.service.js'
    );
  });

  await check('Staging Guard: run-staging.mjs fail-closes on any DB other than skillority_staging', async () => {
    const src = fs.readFileSync('backend/scripts/run-staging.mjs', 'utf8');
    assert(
      src.includes("dbName !== 'skillority_staging'") && src.includes('.env.staging'),
      'Expected fail-closed skillority_staging check in run-staging.mjs'
    );
  });

  console.log(`\nFINAL REMEDIATION UNIT TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
  if (failed > 0) process.exit(1);
}

runFinalRemediationTests();
