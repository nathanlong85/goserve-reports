import { chromium, devices, test as base } from '@playwright/test';

export { expect } from '@playwright/test';

// A profile on disk, as a real install has. Playwright's usual temporary profile crashes
// Chromium when it reads a stored folder handle back after a reload.
export const test = base.extend({
  context: async ({ baseURL, launchOptions }, use, testInfo) => {
    const context = await chromium.launchPersistentContext(testInfo.outputPath('profile'), {
      ...launchOptions,
      ...devices['Desktop Chrome'],
      baseURL,
    });
    await use(context);
    await context.close();
  },
});
