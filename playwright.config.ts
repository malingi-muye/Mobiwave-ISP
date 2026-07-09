import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60000,
  expect: { timeout: 10000 },
  use: {
    baseURL: 'https://mobiwave-isp.vercel.app',
    headless: true,
    screenshot: 'only-on-failure',
  },
  webServer: undefined,
});
