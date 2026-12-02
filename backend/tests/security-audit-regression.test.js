import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { isSafeHttpUrl, isValidObjectId, sanitizeQueryString } from '../src/utils/validation.js';

const API = 'http://127.0.0.1:5000/api';
const credsPath = path.resolve(process.cwd(), 'test-credentials.dev.json');
const creds = JSON.parse(fs.readFileSync(credsPath, 'utf8'));

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`[PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`[FAIL] ${name}: ${err.message}`);
    failed++;
  }
}

async function req(url, opts = {}) {
  const res = await fetch(url, opts);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // non-JSON
  }
  return { status: res.status, headers: Object.fromEntries(res.headers.entries()), json, text };
}

async function login(email, password) {
  const r = await req(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  assert.equal(r.status, 200, `Login failed for ${email}: HTTP ${r.status}`);
  return {
    token: r.json.data.accessToken,
    user: r.json.data.user,
    cookies: r.headers['set-cookie'] || '',
  };
}

async function main() {
  console.log('=== SKILLORITY SECURITY AUDIT REGRESSION TEST SUITE ===\n');

  // Unit checks for validation helpers
  await test('Unit: isSafeHttpUrl allows http/https and blocks javascript:/data:/vbscript:', () => {
    assert.equal(isSafeHttpUrl('https://skillority.app/avatar.png'), true);
    assert.equal(isSafeHttpUrl('http://localhost:3000'), true);
    assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
    assert.equal(isSafeHttpUrl('DATA:text/html,<script>alert(1)</script>'), false);
    assert.equal(isSafeHttpUrl('vbscript:msgbox(1)'), false);
  });

  await test('Unit: sanitizeQueryString strips null bytes and rejects non-strings', () => {
    assert.equal(sanitizeQueryString('react\0admin'), 'reactadmin');
    assert.equal(sanitizeQueryString({ $regex: '.*' }), undefined);
    assert.equal(sanitizeQueryString(['a', 'b']), undefined);
  });

  await test('Unit: isValidObjectId validates 24-hex ObjectId strings', () => {
    assert.equal(isValidObjectId('507f1f77bcf86cd799439011'), true);
    assert.equal(isValidObjectId('invalid-id'), false);
    assert.equal(isValidObjectId('507f1f77bcf86cd79943901'), false);
  });

  // Create disposable student & company for live API regression checks
  const rnd = crypto.randomBytes(4).toString('hex');
  const testPass = 'SecRegPass2026!';
  const sEmail = `reg.student.${rnd}@skillority.test`;
  const cEmail = `reg.company.${rnd}@skillority.test`;

  const sSignup = await req(`${API}/auth/signup/student`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: sEmail, password: testPass, firstName: 'Reg', lastName: 'Student' }),
  });
  assert.equal(sSignup.status, 201);
  const student = { token: sSignup.json.data.accessToken, user: sSignup.json.data.user, cookies: sSignup.headers['set-cookie'] || '' };

  const cSignup = await req(`${API}/auth/signup/company`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: cEmail, password: testPass, firstName: 'Reg', lastName: 'Company', companyName: `RegCo ${rnd}` }),
  });
  assert.equal(cSignup.status, 201);
  const company = { token: cSignup.json.data.accessToken, user: cSignup.json.data.user };

  const admin = await login(creds.accounts.adminDemo.email, creds.accounts.adminDemo.password);

  // FIND-04: Injection, Invalid ObjectId, Type Confusion, Error Leakage
  await test('FIND-04a: NoSQL operator in course search query is sanitized (HTTP 200, no 500)', async () => {
    const r = await req(`${API}/courses?search[$regex]=.*&search[$options]=i`);
    assert.equal(r.status, 200);
    assert.equal(r.json.success, true);
  });

  await test('FIND-04b: Null byte in course search is sanitized (HTTP 200, no 500)', async () => {
    const r = await req(`${API}/courses?search=test%00admin`);
    assert.equal(r.status, 200);
    assert.equal(r.json.success, true);
  });

  await test('FIND-04c: Invalid ObjectId returns 400 INVALID_ID without Prisma leakage', async () => {
    const r1 = await req(`${API}/courses/invalid-id`);
    assert.equal(r1.status, 400);
    assert.equal(r1.json.error.code, 'INVALID_ID');
    assert.equal(r1.text.includes('prisma'), false);

    const r2 = await req(`${API}/messages/conversations/invalid-id`, {
      headers: { Authorization: `Bearer ${student.token}` },
    });
    assert.equal(r2.status, 400);
    assert.equal(r2.json.error.code, 'INVALID_ID');
  });

  await test('FIND-04d: Messaging type confusion rejected with 400 BAD_REQUEST', async () => {
    const r = await req(`${API}/messages/conversations/${student.user.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${student.token}` },
      body: JSON.stringify({ recipientId: { $ne: '' }, content: ['array'] }),
    });
    assert.equal(r.status, 400);
    assert.equal(r.json.error.code, 'BAD_REQUEST');
  });

  // FIND-02: Stored/Blind XSS via javascript: URIs
  await test('FIND-02a: javascript: URI rejected in profile avatar & website', async () => {
    const r1 = await req(`${API}/profiles/me`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${student.token}` },
      body: JSON.stringify({ avatar: 'javascript:alert(1)' }),
    });
    assert.equal(r1.status, 400);

    const r2 = await req(`${API}/profiles/me`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${company.token}` },
      body: JSON.stringify({ website: 'javascript:alert(document.domain)' }),
    });
    assert.equal(r2.status, 400);
  });

  await test('FIND-02b: Valid https:// URL still accepted in profile', async () => {
    const r = await req(`${API}/profiles/me`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${company.token}` },
      body: JSON.stringify({ website: 'https://skillority.app' }),
    });
    assert.equal(r.status, 200);
  });

  await test('FIND-02c: javascript: URI rejected in job application URLs', async () => {
    const opps = await req(`${API}/careers/opportunities?limit=1`);
    const oppId = opps.json?.data?.[0]?.id;
    assert.ok(oppId, 'Expected at least 1 opportunity');

    const r = await req(`${API}/careers/opportunities/${oppId}/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${student.token}` },
      body: JSON.stringify({
        coverLetter: 'Valid cover letter',
        portfolioUrl: 'javascript:alert(1)',
      }),
    });
    assert.equal(r.status, 400);
  });

  // FIND-01: Cross-course lesson completion bypass
  await test('FIND-01: Cross-course lesson completion is rejected with 404', async () => {
    const courses = await req(`${API}/courses?limit=5`);
    const c1 = courses.json.data[0];
    const c2 = courses.json.data[1];
    assert.ok(c1 && c2, 'Expected at least 2 courses');

    await req(`${API}/learning/enroll/${c1.id}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${student.token}` },
    });

    const c2Detail = await req(`${API}/courses/${c2.id}?includeContent=true`, {
      headers: { Authorization: `Bearer ${student.token}` },
    });
    const c2LessonId = c2Detail.json?.data?.chapters?.[0]?.lessons?.[0]?.id;
    assert.ok(c2LessonId, 'Expected lesson in course 2');

    const r = await req(`${API}/learning/courses/${c1.id}/lessons/${c2LessonId}/complete`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${student.token}` },
    });
    assert.equal(r.status, 404);
  });

  // FIND-06: Bounded pagination
  await test('FIND-06: Admin users pagination limit=999999 is capped at 100', async () => {
    const r = await req(`${API}/admin/users?limit=999999`, {
      headers: { Authorization: `Bearer ${admin.token}` },
    });
    assert.equal(r.status, 200);
    assert.ok(r.json.meta.limit <= 100, `Expected limit <= 100, got ${r.json.meta.limit}`);
  });

  // FIND-03: Logout invalidates accessToken immediately
  await test('FIND-03: Logout immediately revokes active accessToken (401 SESSION_REVOKED)', async () => {
    const logoutRes = await req(`${API}/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${student.token}` },
    });
    assert.equal(logoutRes.status, 200);

    const meAfter = await req(`${API}/auth/me`, {
      headers: { Authorization: `Bearer ${student.token}` },
    });
    assert.equal(meAfter.status, 401);
    assert.equal(meAfter.json.error.code, 'SESSION_REVOKED');
  });

  // FIND-010: Career paths & opportunities query operator / HPP sanitization
  await test('FIND-010a: NoSQL operator in career paths query is sanitized (HTTP 200, no 500)', async () => {
    const r = await req(`${API}/careers/paths?category[$ne]=nonexistent&difficulty[$gt]=`);
    assert.equal(r.status, 200);
    assert.equal(r.json.success, true);
  });

  await test('FIND-010b: HTTP Parameter Pollution in career paths query is sanitized (HTTP 200, no 500)', async () => {
    const r = await req(`${API}/careers/paths?category=Tech&category=Design`);
    assert.equal(r.status, 200);
    assert.equal(r.json.success, true);
  });

  console.log(`\n=== SECURITY AUDIT REGRESSION SUMMARY: ${passed} Passed, ${failed} Failed ===`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
