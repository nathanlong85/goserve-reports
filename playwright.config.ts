import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4173/goserve-reports/';

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: url },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url,
    // Lets a feature test check that the release number reaches the page.
    env: { APP_VERSION: 'v0.0.0-test' },
    reuseExistingServer: !process.env.CI,
  },
});
