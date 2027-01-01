import { expect, test } from './test.ts';

test('has what the browser needs to install it', async ({ page, request }) => {
  await page.goto('./');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBeTruthy();
  const manifestUrl = new URL(href!, page.url()).href;
  const manifest = (await (await request.get(manifestUrl)).json()) as {
    name: string;
    display: string;
    start_url: string;
    scope: string;
    icons: { src: string; sizes: string; purpose?: string }[];
  };
  expect(manifest).toMatchObject({
    name: 'GoServe Reports',
    display: 'standalone',
    start_url: '/goserve-reports/',
    scope: '/goserve-reports/',
  });
  expect(manifest.icons.map((icon) => `${icon.sizes} ${icon.purpose ?? 'any'}`)).toEqual([
    '192x192 any',
    '512x512 any',
    '512x512 maskable',
  ]);
  for (const icon of manifest.icons) {
    const response = await request.get(new URL(icon.src, manifestUrl).href);
    expect(response.headers()['content-type']).toBe('image/png');
    // A PNG header holds its width and height at bytes 16 and 20.
    const png = await response.body();
    expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`).toBe(icon.sizes);
  }
});

test('opens and saves a file with no internet connection', async ({ page, context }) => {
  await page.addInitScript(() => {
    Object.assign(window, {
      showDirectoryPicker: async () =>
        (await navigator.storage.getDirectory()).getDirectoryHandle('Reports', { create: true }),
    });
  });
  await page.goto('./');
  await expect(page.getByText('Ready to work offline: yes')).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'GoServe Reports' })).toBeVisible();
  await page.getByRole('button', { name: 'Choose folder' }).click();
  await page.getByRole('button', { name: 'Save a test file' }).click();
  await expect(page.getByRole('status')).toContainText('matches');
});

test('does not claim to work offline when the stored files are gone', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByText('Ready to work offline: yes')).toBeVisible();
  await page.evaluate(async () => {
    for (const name of await caches.keys()) await caches.delete(name);
  });
  await page.reload();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect(page.getByText('Ready to work offline: no')).toBeVisible();
});

test('shows which release it was built from', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByText('Version: v0.0.0-test')).toBeVisible();
});
