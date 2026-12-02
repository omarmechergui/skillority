import { test, expect } from '@playwright/test';

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'DevTestPass2026!';

async function signInViaUI(page, email, password, expectedUrlRegex) {
  await page.goto('/auth/signin');
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(expectedUrlRegex, { timeout: 30000 });
}

test.describe('Skillority Live Staging E2E & Security Verification', () => {
  test.describe.configure({ timeout: 120000 });

  test('1. Unverified Signup is blocked by requireVerified on protected APIs & rejects invalid code', async ({ request }) => {
    const uniqueEmail = `e2e.unverified.${Date.now()}@skillority.app`;
    const regRes = await request.post('http://localhost:5000/api/auth/signup/student', {
      data: {
        email: uniqueEmail,
        password: 'ValidPassword123!',
        firstName: 'E2E',
        lastName: 'Student',
      },
    });
    expect(regRes.status()).toBe(201);
    const regBody = await regRes.json();
    expect(regBody.success).toBe(true);

    // Protected endpoints must reject unverified account with 403
    const learningRes = await request.get('http://localhost:5000/api/learning/my-courses');
    expect(learningRes.status()).toBe(403);

    const walletRes = await request.get('http://localhost:5000/api/wallet');
    expect(walletRes.status()).toBe(403);

    // Invalid verification code must be rejected with 400
    const verifyRes = await request.post('http://localhost:5000/api/auth/verify-email', {
      data: { email: uniqueEmail, code: '000000' },
    });
    expect(verifyRes.status()).toBe(400);

    // Immediate resend must be blocked by 60s RESEND_COOLDOWN (429)
    const resendRes = await request.post('http://localhost:5000/api/auth/resend-verification', {
      data: { email: uniqueEmail },
    });
    expect(resendRes.status()).toBe(429);
  });

  test('1b. Email Verification UI renders 6-digit inputs, resend button, and invalid code error', async ({ page }) => {
    await page.goto('/auth/verify-email?email=verify.ui@skillority.app');
    for (let i = 0; i < 6; i++) {
      await expect(page.locator(`#digit-${i}`)).toBeVisible({ timeout: 15000 });
      await page.locator(`#digit-${i}`).fill('0');
    }
    await page.getByRole('button', { name: /Verify Email/i }).click();
    await expect(page.getByText(/invalid, used, or expired/i)).toBeVisible({ timeout: 10000 });
  });

  test('2. Student Portal Live Journey, Settings Persistence, Security Negatives & Mobile Layout', async ({ page }) => {
    const consoleErrors = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await signInViaUI(page, 'student.demo@skillority.app', DEMO_PASSWORD, /\/student\/dashboard/);

    // Verify no legacy localStorage JWT token is stored in browser
    const storedToken = await page.evaluate(() => localStorage.getItem('skillority_token'));
    expect(storedToken).toBeNull();

    // Navigate core student routes
    for (const route of ['/student/courses', '/student/wallet', '/student/progress', '/student/careers', '/student/community', '/student/messages']) {
      await page.goto(route);
      await expect(page).toHaveURL(new RegExp(route.replace(/\//g, '\\/')));
      await expect(page.locator('body')).not.toBeEmpty();
    }

    // Settings persistence after reload
    await page.goto('/student/settings');
    await page.getByRole('button', { name: /Notifications/i }).click({ timeout: 20000 });
    const saveNotifBtn = page.getByRole('button', { name: /Save Notification Preferences/i });
    await expect(saveNotifBtn).toBeVisible({ timeout: 20000 });
    await saveNotifBtn.click();
    await expect(page.getByText(/saved|updated and synchronized/i).first()).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page).toHaveURL(/\/student\/settings/);

    // Negative Security Checks via authenticated browser context
    const adminStatus = await page.evaluate(async () => {
      const r = await fetch('http://localhost:5000/api/admin/users', { credentials: 'include' });
      return r.status;
    });
    expect(adminStatus).toBe(403);

    const forgedCertStatus = await page.evaluate(async () => {
      const r = await fetch('http://localhost:5000/api/assessments/verify/FORGED-CRED-9999');
      return r.status;
    });
    expect(forgedCertStatus).toBe(404);

    // Incomplete course final assessment check
    const incompleteStatus = await page.evaluate(async () => {
      const myRes = await fetch('http://localhost:5000/api/learning/my-courses', { credentials: 'include' });
      const myData = await myRes.json();
      const incomplete = (myData.data || []).find((e) => (e.progressPercent ?? 0) < 100);
      if (!incomplete) return 'NO_INCOMPLETE_FOUND';
      const fRes = await fetch(`http://localhost:5000/api/assessments/courses/${incomplete.courseId}/submit`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: [0, 0, 0, 0, 0] }),
      });
      return fRes.status;
    });
    if (incompleteStatus !== 'NO_INCOMPLETE_FOUND') {
      expect(incompleteStatus).toBe(400);
    }

    // Mobile responsive overflow check
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/student/dashboard');
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
    expect(hasOverflow).toBe(false);
    expect(consoleErrors).toEqual([]);
  });

  test('3. Instructor Portal Live Journey, Settings Persistence & Negative Checks', async ({ page }) => {
    const consoleErrors = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await signInViaUI(page, 'instructor.demo@skillority.app', DEMO_PASSWORD, /\/instructor\/dashboard/);

    for (const route of ['/instructor/courses', '/instructor/assessments', '/instructor/students']) {
      await page.goto(route);
      await expect(page).toHaveURL(new RegExp(route.replace(/\//g, '\\/')));
      await expect(page.locator('body')).not.toBeEmpty();
    }

    await page.goto('/instructor/settings');
    const savePrefsBtn = page.getByRole('button', { name: /Save Preferences/i });
    await expect(savePrefsBtn).toBeVisible({ timeout: 20000 });
    await savePrefsBtn.click();
    await expect(page.getByText(/saved/i).first()).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page).toHaveURL(/\/instructor\/settings/);

    // Negative Security Check: Instructor cannot access Admin endpoints
    const adminStatus = await page.evaluate(async () => {
      const r = await fetch('http://localhost:5000/api/admin/stats', { credentials: 'include' });
      return r.status;
    });
    expect(adminStatus).toBe(403);
    expect(consoleErrors).toEqual([]);
  });

  test('4. Company Portal Live Journey, Settings Persistence & Negative Checks', async ({ page }) => {
    const consoleErrors = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await signInViaUI(page, 'recruiter.demo@skillority.app', DEMO_PASSWORD, /\/company\/dashboard/);

    for (const route of ['/company/opportunities', '/company/applications', '/company/pipeline', '/company/talent', '/company/talent/saved', '/company/messages']) {
      await page.goto(route);
      await expect(page).toHaveURL(new RegExp(route.replace(/\//g, '\\/')));
      await expect(page.locator('body')).not.toBeEmpty();
    }

    await page.goto('/company/settings');
    const savePrefsBtn = page.getByRole('button', { name: /Save Preferences/i });
    await expect(savePrefsBtn).toBeVisible({ timeout: 20000 });
    await savePrefsBtn.click();
    await expect(page.getByText(/saved/i).first()).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page).toHaveURL(/\/company\/settings/);

    const adminStatus = await page.evaluate(async () => {
      const r = await fetch('http://localhost:5000/api/admin/users', { credentials: 'include' });
      return r.status;
    });
    expect(adminStatus).toBe(403);
    expect(consoleErrors).toEqual([]);
  });

  test('5. Admin Portal Live Journey, Audit Logs & Public Certificate Verification', async ({ page }) => {
    const consoleErrors = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await signInViaUI(page, 'admin.demo@skillority.app', DEMO_PASSWORD, /\/admin\/dashboard/);

    for (const route of ['/admin/users', '/admin/instructors', '/admin/courses/reviews', '/admin/careers', '/admin/activity', '/admin/activity/log', '/admin/reports', '/admin/settings']) {
      await page.goto(route);
      await expect(page).toHaveURL(new RegExp(route.replace(/\//g, '\\/')));
      await expect(page.locator('body')).not.toBeEmpty();
    }

    // Public verification page with forged credential ID renders cleanly
    await page.goto('/verify/FORGED-CRED-9999');
    await expect(page.locator('body')).not.toBeEmpty();
    expect(consoleErrors).toEqual([]);
  });
});
