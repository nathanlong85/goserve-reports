import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './test.ts';

test('page loads with no accessibility problems', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'GoServe Reports' })).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

// The system folder picker cannot be automated, so these tests hand the app a folder
// from the browser's private file system. Storing and writing are the real thing.
// Flags in localStorage stand in for things the person or the computer might do.
async function fakePicker(page: Page) {
  await page.addInitScript(() => {
    Object.assign(window, {
      showDirectoryPicker: async (options?: { mode?: string }) => {
        // Saving needs write access, so asking for less is a bug.
        if (options?.mode !== 'readwrite') throw new DOMException('read only', 'SecurityError');
        if (localStorage.getItem('cancel')) throw new DOMException('cancelled', 'AbortError');
        const root = await navigator.storage.getDirectory();
        return root.getDirectoryHandle('Reports', { create: true });
      },
    });
    Object.assign(FileSystemHandle.prototype, {
      queryPermission: (options?: { mode?: string }) =>
        Promise.resolve(options?.mode !== 'readwrite' || localStorage.getItem('lapsed') ? 'prompt' : 'granted'),
      requestPermission: (options?: { mode?: string }) => {
        if (options?.mode !== 'readwrite') return Promise.resolve('denied');
        if (localStorage.getItem('refuse')) return Promise.resolve('denied');
        localStorage.removeItem('lapsed');
        return Promise.resolve('granted');
      },
    });
  });
}

const flag = (page: Page, name: string) => page.evaluate((n) => localStorage.setItem(n, 'yes'), name);

const savedFiles = (page: Page) =>
  page.evaluate(async () => {
    const root = await navigator.storage.getDirectory();
    const folder = await root.getDirectoryHandle('Reports');
    const contents: string[] = [];
    for await (const handle of (folder as unknown as { values(): AsyncIterable<FileSystemFileHandle> }).values()) {
      contents.push(await (await handle.getFile()).text());
    }
    return contents;
  });

const button = (page: Page, name: string) => page.getByRole('button', { name });
const status = (page: Page) => page.getByRole('status');

async function expectNoAccessibilityProblems(page: Page) {
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}

async function chooseAndSave(page: Page) {
  await button(page, 'Choose folder').click();
  await button(page, 'Save a test file').click();
  await expect(status(page)).toContainText('The app read it back and it matches.');
}

test.describe('folder', () => {
  test.beforeEach(async ({ page }) => {
    await fakePicker(page);
    await page.goto('./');
  });

  test('choose a folder and save a file to it', async ({ page }) => {
    await chooseAndSave(page);
    expect(await savedFiles(page)).toEqual(['This is a test file from GoServe Reports. It is safe to delete.\n']);
    await expectNoAccessibilityProblems(page);
  });

  test('remembers the folder after a reload', async ({ page }) => {
    await page.clock.setFixedTime(new Date(2027, 0, 2, 9, 0, 0));
    await chooseAndSave(page);
    await page.reload();
    await page.clock.setFixedTime(new Date(2027, 0, 2, 9, 0, 1));
    await expect(page.getByText('Folder: Reports')).toBeVisible();
    await button(page, 'Save a test file').click();
    await expect(status(page)).toContainText('matches');
    expect(await savedFiles(page)).toHaveLength(2);
  });

  test('reconnects when permission has lapsed', async ({ page }) => {
    await chooseAndSave(page);
    await flag(page, 'lapsed');
    await page.reload();
    await button(page, 'Reconnect folder').click();
    await button(page, 'Save a test file').click();
    await expect(status(page)).toContainText('matches');
  });

  test('explains a refused permission', async ({ page }) => {
    await chooseAndSave(page);
    await flag(page, 'lapsed');
    await flag(page, 'refuse');
    await page.reload();
    await button(page, 'Reconnect folder').click();
    await expect(status(page)).toContainText('The app was not allowed to use that folder.');
    await expectNoAccessibilityProblems(page);
  });

  test('explains a folder that has gone', async ({ page }) => {
    await chooseAndSave(page);
    await page.evaluate(async () => {
      const root = await navigator.storage.getDirectory();
      await root.removeEntry('Reports', { recursive: true });
    });
    await button(page, 'Save a test file').click();
    await expect(status(page)).toContainText('The app could not find that folder.');
    await expect(button(page, 'Choose a different folder')).toBeEnabled();
  });

  test('cancelling the picker keeps the earlier folder', async ({ page }) => {
    await chooseAndSave(page);
    await flag(page, 'cancel');
    await button(page, 'Choose a different folder').click();
    await expect(status(page)).toContainText('No folder was chosen.');
    await expect(page.getByText('Folder: Reports')).toBeVisible();
    await expect(button(page, 'Save a test file')).toBeEnabled();
  });

  test('works by keyboard only', async ({ page }) => {
    await page.keyboard.press('Tab');
    await expect(button(page, 'Choose folder')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(button(page, 'Save a test file')).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(button(page, 'Save a test file')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(status(page)).toContainText('matches');
  });

  test('never overwrites a file that is already there', async ({ page }) => {
    await page.clock.setFixedTime(new Date(2027, 0, 2, 9, 0, 0));
    await page.evaluate(async () => {
      const root = await navigator.storage.getDirectory();
      const folder = await root.getDirectoryHandle('Reports', { create: true });
      const file = await folder.getFileHandle('goserve-trial-2027-01-02-090000.txt', { create: true });
      const writer = await file.createWritable();
      await writer.write('mine');
      await writer.close();
    });
    await chooseAndSave(page);
    await expect(status(page)).toContainText('goserve-trial-2027-01-02-090000 (2).txt');
    await button(page, 'Save a test file').click();
    await expect(status(page)).toContainText('(3).txt');
    const files = await savedFiles(page);
    expect(files).toHaveLength(3);
    expect(files).toContain('mine');
  });

  test('leaves no half-written file behind', async ({ page }) => {
    await button(page, 'Choose folder').click();
    await page.evaluate(() => {
      FileSystemWritableFileStream.prototype.write = () => Promise.reject(new DOMException('full', 'QuotaExceededError'));
    });
    await button(page, 'Save a test file').click();
    await expect(status(page)).toContainText('The file could not be saved.');
    expect(await savedFiles(page)).toEqual([]);
  });

  test('shows that it is not installed', async ({ page }) => {
    await expect(page.getByText('Installed: no')).toBeVisible();
  });

  test('forgets the old folder when a new one cannot be stored', async ({ page }) => {
    await chooseAndSave(page);
    await page.evaluate(() => {
      IDBObjectStore.prototype.put = () => {
        throw new DOMException('full', 'QuotaExceededError');
      };
    });
    await button(page, 'Choose a different folder').click();
    await expect(status(page)).toContainText('cannot remember it for next time');
    await page.reload();
    await expect(button(page, 'Choose folder')).toBeVisible();
    await expect(page.getByText('Folder: Reports')).toHaveCount(0);
  });

  test('sends nothing over the network', async ({ page }) => {
    await expect(button(page, 'Choose folder')).toBeVisible();
    const requests: string[] = [];
    page.on('request', (request) => requests.push(request.url()));
    await chooseAndSave(page);
    expect(requests).toEqual([]);
  });
});

test('still works when the browser will not store the folder', async ({ page }) => {
  await fakePicker(page);
  await page.addInitScript(() => {
    indexedDB.open = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
  });
  await page.goto('./');
  await button(page, 'Choose folder').click();
  await expect(status(page)).toContainText('cannot remember it for next time');
  await button(page, 'Save a test file').click();
  await expect(status(page)).toContainText('matches');
});

test('explains a browser that cannot use folders', async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(window, { showDirectoryPicker: undefined });
  });
  await page.goto('./');
  await expect(page.getByText('This browser cannot save to a folder.')).toBeVisible();
  await expect(button(page, 'Choose folder')).toHaveCount(0);
  await expectNoAccessibilityProblems(page);
});
