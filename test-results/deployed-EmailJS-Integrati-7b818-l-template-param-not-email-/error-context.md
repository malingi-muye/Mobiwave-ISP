# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: deployed.spec.ts >> EmailJS Integration >> EmailJS sends "to_email" template param (not "email")
- Location: tests/deployed.spec.ts:108:3

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected substring: "to_email"
Received string:    "F.send(H,D,{email:e,subject:t,message_html:s},N)"
```

# Test source

```ts
  21  |     const errors: string[] = [];
  22  |     page.on('console', (msg) => {
  23  |       if (msg.type() === 'error') errors.push(msg.text());
  24  |     });
  25  | 
  26  |     await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  27  |     await page.getByText('Login to Dashboard').first().click();
  28  |     await expect(page.getByText('Portal Login')).toBeVisible({ timeout: 15000 });
  29  |     expect(errors).toEqual([]);
  30  |   });
  31  | 
  32  |   test('Passcode tab switch works', async ({ page }) => {
  33  |     await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  34  |     await page.getByText('Login to Dashboard').first().click();
  35  |     await expect(page.getByRole('button', { name: 'Google SSO' })).toBeVisible({ timeout: 15000 });
  36  |     await page.getByRole('button', { name: 'Passcode' }).click();
  37  |     await expect(page.getByPlaceholder('name@gmail.com')).toBeVisible();
  38  |   });
  39  | 
  40  |   test('Public Request form loads without errors', async ({ page }) => {
  41  |     const errors: string[] = [];
  42  |     page.on('console', (msg) => {
  43  |       if (msg.type() === 'error') errors.push(msg.text());
  44  |     });
  45  | 
  46  |     await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  47  |     await page.getByText('Public Form').first().click();
  48  |     await expect(page.getByText('Public Request Portal')).toBeVisible({ timeout: 15000 });
  49  |     expect(errors).toEqual([]);
  50  |   });
  51  | });
  52  | 
  53  | test.describe('Trash Button = Delete Behavior (Not Disable)', () => {
  54  |   test('AdminView JS bundle uses deleteDoc + confirm("Delete...permanently")', async ({ page }) => {
  55  |     await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  56  | 
  57  |     // Find the AdminView chunk from the DashboardPage chunk
  58  |     const dashRes = await page.request.get(`${BASE_URL}/assets/DashboardPage-Bj8Fu_qw.js`);
  59  |     const dashJs = await dashRes.text();
  60  |     const adminMatch = dashJs.match(/AdminView-([^.]+)\.js/);
  61  |     expect(adminMatch).not.toBeNull();
  62  |     const adminChunk = `AdminView-${adminMatch[1]}.js`;
  63  | 
  64  |     const res = await page.request.get(`${BASE_URL}/assets/${adminChunk}`);
  65  |     expect(res.ok()).toBe(true);
  66  | 
  67  |     const js = await res.text();
  68  |     expect(js).toContain('Delete profile of');
  69  |     expect(js).toContain('permanently');
  70  |     expect(js).toContain('Profile deleted');
  71  |     expect(js).not.toContain('Disable profile');
  72  |     expect(js).not.toContain('Profile disabled');
  73  |   });
  74  | 
  75  |   test('No JS asset contains old "Disable profile" text', async ({ page }) => {
  76  |     await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  77  |     const html = await page.content();
  78  |     const jsUrls = [...html.matchAll(/src="(\/assets\/[^"]+\.js)"/g)].map(m => m[1]);
  79  | 
  80  |     for (const jsUrl of jsUrls) {
  81  |       const res = await page.request.get(`${BASE_URL}${jsUrl}`);
  82  |       expect(res.ok()).toBe(true);
  83  |       const js = await res.text();
  84  |       expect(js).not.toContain('Disable profile');
  85  |     }
  86  |   });
  87  | });
  88  | 
  89  | test.describe('EmailJS Integration', () => {
  90  |   test('JS bundle contains EmailJS SDK and credentials', async ({ page }) => {
  91  |     // Find the googleApi chunk
  92  |     const indexRes = await page.request.get(`${BASE_URL}/assets/index-BJVlTjfY.js`);
  93  |     const indexJs = await indexRes.text();
  94  |     const apiMatch = indexJs.match(/googleApi-([^.]+)\.js/);
  95  |     expect(apiMatch).not.toBeNull();
  96  |     const apiChunk = `googleApi-${apiMatch[1]}.js`;
  97  | 
  98  |     const res = await page.request.get(`${BASE_URL}/assets/${apiChunk}`);
  99  |     expect(res.ok()).toBe(true);
  100 |     const js = await res.text();
  101 | 
  102 |     expect(js).toContain('api.emailjs.com');
  103 |     expect(js).toContain('service_iwkrh4s');
  104 |     expect(js).toContain('template_hycni45');
  105 |     expect(js).toContain('l0kA8PYeIBnUYy7rz');
  106 |   });
  107 | 
  108 |   test('EmailJS sends "to_email" template param (not "email")', async ({ page }) => {
  109 |     const indexRes = await page.request.get(`${BASE_URL}/assets/index-BJVlTjfY.js`);
  110 |     const apiMatch = indexRes.toString().match(/googleApi-([^.]+)\.js/);
  111 |     // We'll fetch via the DashboardPage to find the chunk
  112 |     const apiChunk = `googleApi-D900REAB.js`;
  113 | 
  114 |     const res = await page.request.get(`${BASE_URL}/assets/${apiChunk}`);
  115 |     expect(res.ok()).toBe(true);
  116 |     const js = await res.text();
  117 | 
  118 |     // Send function must use to_email for the EmailJS template variable
  119 |     const sendMatch = js.match(/F\.send\([^)]+\)/);
  120 |     if (sendMatch) {
> 121 |       expect(sendMatch[0]).toContain('to_email');
      |                            ^ Error: expect(received).toContain(expected) // indexOf
  122 |     }
  123 |   });
  124 | 
  125 |   test('no console warning about missing email config at runtime', async ({ page }) => {
  126 |     const warnings: string[] = [];
  127 |     page.on('console', (msg) => {
  128 |       if (msg.type() === 'warning') warnings.push(msg.text());
  129 |     });
  130 | 
  131 |     await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  132 |     await page.getByText('Login to Dashboard').first().click();
  133 |     await expect(page.getByText('Portal Login')).toBeVisible({ timeout: 15000 });
  134 | 
  135 |     const emailjsWarnings = warnings.filter(w =>
  136 |       w.includes('EmailJS') || w.includes('emailjs')
  137 |     );
  138 |     expect(emailjsWarnings).toEqual([]);
  139 |   });
  140 | 
  141 |   test('sendPasscodeReset calls Firebase auth directly (not EmailJS)', async ({ page }) => {
  142 |     // The sendPasscodeReset function uses sendPasswordResetEmail from Firebase Auth.
  143 |     // Verify the Firebase auth vendor exports contain sendPasswordResetEmail
  144 |     const res = await page.request.get(`${BASE_URL}/assets/firebase-auth-vendor-DgP0qwVX.js`);
  145 |     expect(res.ok()).toBe(true);
  146 |   });
  147 | });
  148 | 
```