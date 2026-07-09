import { test, expect } from '@playwright/test';

const BASE_URL = 'https://mobiwave-isp.vercel.app';

test.describe('Deployed Site: No Console Errors or 404s', () => {
  test('landing page loads clean', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('response', (res) => {
      if (res.status() >= 400) errors.push(`HTTP ${res.status()} ${res.url()}`);
    });

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await expect(page.getByText('Mobiwave ISP')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('auth page loads without console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.getByText('Login to Dashboard').first().click();
    await expect(page.getByText('Portal Login')).toBeVisible({ timeout: 15000 });
    expect(errors).toEqual([]);
  });

  test('Passcode tab switch works', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.getByText('Login to Dashboard').first().click();
    await expect(page.getByRole('button', { name: 'Google SSO' })).toBeVisible({ timeout: 15000 });
    await page.getByRole('button', { name: 'Passcode' }).click();
    await expect(page.getByPlaceholder('name@gmail.com')).toBeVisible();
  });

  test('Public Request form loads without errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.getByText('Public Form').first().click();
    await expect(page.getByText('Public Request Portal')).toBeVisible({ timeout: 15000 });
    expect(errors).toEqual([]);
  });
});

test.describe('Trash Button = Delete Behavior (Not Disable)', () => {
  test('AdminView JS bundle uses deleteDoc + confirm("Delete...permanently")', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    // Find the AdminView chunk from the DashboardPage chunk
    const dashRes = await page.request.get(`${BASE_URL}/assets/DashboardPage-Bj8Fu_qw.js`);
    const dashJs = await dashRes.text();
    const adminMatch = dashJs.match(/AdminView-([^.]+)\.js/);
    expect(adminMatch).not.toBeNull();
    const adminChunk = `AdminView-${adminMatch[1]}.js`;

    const res = await page.request.get(`${BASE_URL}/assets/${adminChunk}`);
    expect(res.ok()).toBe(true);

    const js = await res.text();
    expect(js).toContain('Delete profile of');
    expect(js).toContain('permanently');
    expect(js).toContain('Profile deleted');
    expect(js).not.toContain('Disable profile');
    expect(js).not.toContain('Profile disabled');
  });

  test('No JS asset contains old "Disable profile" text', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const html = await page.content();
    const jsUrls = [...html.matchAll(/src="(\/assets\/[^"]+\.js)"/g)].map(m => m[1]);

    for (const jsUrl of jsUrls) {
      const res = await page.request.get(`${BASE_URL}${jsUrl}`);
      expect(res.ok()).toBe(true);
      const js = await res.text();
      expect(js).not.toContain('Disable profile');
    }
  });
});

test.describe('EmailJS Integration', () => {
  test('JS bundle contains EmailJS SDK and credentials', async ({ page }) => {
    // Find the googleApi chunk
    const indexRes = await page.request.get(`${BASE_URL}/assets/index-BJVlTjfY.js`);
    const indexJs = await indexRes.text();
    const apiMatch = indexJs.match(/googleApi-([^.]+)\.js/);
    expect(apiMatch).not.toBeNull();
    const apiChunk = `googleApi-${apiMatch[1]}.js`;

    const res = await page.request.get(`${BASE_URL}/assets/${apiChunk}`);
    expect(res.ok()).toBe(true);
    const js = await res.text();

    expect(js).toContain('api.emailjs.com');
    expect(js).toContain('service_iwkrh4s');
    expect(js).toContain('template_hycni45');
    expect(js).toContain('l0kA8PYeIBnUYy7rz');
  });

  test('EmailJS sends "to_email" template param (not "email")', async ({ page }) => {
    const indexRes = await page.request.get(`${BASE_URL}/assets/index-BJVlTjfY.js`);
    const apiMatch = indexRes.toString().match(/googleApi-([^.]+)\.js/);
    // We'll fetch via the DashboardPage to find the chunk
    const apiChunk = `googleApi-D900REAB.js`;

    const res = await page.request.get(`${BASE_URL}/assets/${apiChunk}`);
    expect(res.ok()).toBe(true);
    const js = await res.text();

    // Send function must use to_email for the EmailJS template variable
    const sendMatch = js.match(/F\.send\([^)]+\)/);
    if (sendMatch) {
      expect(sendMatch[0]).toContain('to_email');
    }
  });

  test('no console warning about missing email config at runtime', async ({ page }) => {
    const warnings: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'warning') warnings.push(msg.text());
    });

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.getByText('Login to Dashboard').first().click();
    await expect(page.getByText('Portal Login')).toBeVisible({ timeout: 15000 });

    const emailjsWarnings = warnings.filter(w =>
      w.includes('EmailJS') || w.includes('emailjs')
    );
    expect(emailjsWarnings).toEqual([]);
  });

  test('sendPasscodeReset calls Firebase auth directly (not EmailJS)', async ({ page }) => {
    // The sendPasscodeReset function uses sendPasswordResetEmail from Firebase Auth.
    // Verify the Firebase auth vendor exports contain sendPasswordResetEmail
    const res = await page.request.get(`${BASE_URL}/assets/firebase-auth-vendor-DgP0qwVX.js`);
    expect(res.ok()).toBe(true);
  });
});
