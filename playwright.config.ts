import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4173/goserve-reports/';

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: url },
  // Full Chromium, not the default headless shell: the shell crashes when it reads a stored
  // folder handle after a reload, and full Chromium is closer to the Chrome people use.
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], channel: 'chromium' } }],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url,
    reuseExistingServer: !process.env.CI,
  },
});
