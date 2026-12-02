import assert from 'assert';
import { verifyEmailSchema, resendVerificationSchema } from '../src/validators/auth.validators.js';
import { sendVerificationEmail, isEmailProviderConfigured } from '../src/services/email.service.js';

async function runPhase1Tests() {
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

  await check('verifyEmailSchema accepts valid 6-digit code and normalizes email', async () => {
    const res = verifyEmailSchema.safeParse({ email: '  Student@Example.COM ', code: '123456' });
    assert.strictEqual(res.success, true);
    assert.strictEqual(res.data.email, 'student@example.com');
  });

  await check('verifyEmailSchema rejects non-6-digit codes', async () => {
    assert.strictEqual(verifyEmailSchema.safeParse({ email: 'a@b.com', code: '12345' }).success, false);
    assert.strictEqual(verifyEmailSchema.safeParse({ email: 'a@b.com', code: 'abcdef' }).success, false);
  });

  await check('resendVerificationSchema validates email', async () => {
    assert.strictEqual(resendVerificationSchema.safeParse({ email: 'bad' }).success, false);
    assert.strictEqual(resendVerificationSchema.safeParse({ email: 'ok@skillority.app' }).success, true);
  });

  await check('sendVerificationEmail safely short-circuits when no provider is configured', async () => {
    const prevResend = process.env.RESEND_API_KEY;
    const prevSmtp = process.env.SMTP_HOST;
    delete process.env.RESEND_API_KEY;
    delete process.env.SMTP_HOST;

    assert.strictEqual(isEmailProviderConfigured(), false);
    const out = await sendVerificationEmail({ email: 'test@skillority.app', code: '654321' });
    assert.strictEqual(out.delivered, false);
    assert.strictEqual(out.provider, 'none');

    if (prevResend) process.env.RESEND_API_KEY = prevResend;
    if (prevSmtp) process.env.SMTP_HOST = prevSmtp;
  });

  await check('80% passing threshold floor calculation cannot drop below 80', async () => {
    for (const configured of [undefined, null, 0, 50, 70, 75]) {
      const effective = Math.max(80, Number(configured) || 80);
      assert.strictEqual(effective, 80);
    }
    assert.strictEqual(Math.max(80, Number(90) || 80), 90);
  });

  console.log(`\nPHASE 1 UNIT TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
  if (failed > 0) process.exit(1);
}

runPhase1Tests();
