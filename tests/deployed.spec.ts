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

  test('API route /api/send-email exists and responds', async ({ page }) => {
    const res = await page.request.post(`${BASE_URL}/api/send-email`, {
      data: { to: 'test@test.com', subject: 'Test', bodyHtml: '<p>test</p>' },
    });
    expect(res.status()).not.toBe(404);
  });
});

test.describe('Trash Button = Delete Behavior (Not Disable)', () => {
  test('AdminView JS bundle uses deleteDoc + confirm("Delete...permanently")', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const html = await page.content();

    const indexSrc = html.match(/src="(\/assets\/index-[^.]+\.js)"/);
    expect(indexSrc).not.toBeNull();
    const indexRes = await page.request.get(`${BASE_URL}${indexSrc![1]}`);
    const indexJs = await indexRes.text();

    const dashMatch = indexJs.match(/(DashboardPage-[^.]+\.js)/);
    expect(dashMatch).not.toBeNull();
    const dashRes = await page.request.get(`${BASE_URL}/assets/${dashMatch![1]}`);
    const dashJs = await dashRes.text();

    const adminMatch = dashJs.match(/(AdminView-[^.]+\.js)/);
    expect(adminMatch).not.toBeNull();

    const res = await page.request.get(`${BASE_URL}/assets/${adminMatch![1]}`);
    expect(res.ok()).toBe(true);
    const js = await res.text();

    expect(js).toContain('Delete profile of');
    expect(js).toContain('permanently');
    expect(js).toContain('Profile deleted');
    expect(js).not.toContain('Disable profile');
    expect(js).not.toContain('Profile disabled');
  });
});

test.describe('EmailJS Integration', () => {
  async function getGoogleApiJs(page: any): Promise<string | null> {
    const html = await page.content();
    const indexSrc = html.match(/src="(\/assets\/index-[^.]+\.js)"/);
    if (!indexSrc) return null;
    const indexRes = await page.request.get(`${BASE_URL}${indexSrc[1]}`);
    const indexJs = await indexRes.text();
    const apiMatch = indexJs.match(/(googleApi-[^.]+\.js)/);
    if (!apiMatch) return null;
    const res = await page.request.get(`${BASE_URL}/assets/${apiMatch[1]}`);
    return res.ok() ? await res.text() : null;
  }

  test('EmailJS SDK is bundled in googleApi chunk', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const js = await getGoogleApiJs(page);
    expect(js).not.toBeNull();
    expect(js!).toContain('api.emailjs.com');
    expect(js!).toContain('email/send');
  });

  test('EmailJS credentials are bundled', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const js = await getGoogleApiJs(page);
    expect(js).not.toBeNull();
    expect(js!).toContain('service_iwkrh4s');
    expect(js!).toContain('template_hycni45');
    expect(js!).toContain('l0kA8PYeIBnUYy7rz');
  });

  test('sendEmail calls /api/send-email first (avoids direct CORS)', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const js = await getGoogleApiJs(page);
    expect(js).not.toBeNull();
    expect(js!).toContain('/api/send-email');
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
});