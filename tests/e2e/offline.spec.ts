import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { advance, begin, button, cached } from './helpers';

test('offline after one visit: every language, every theme, a whole rosary', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await cached(page);
  await context.setOffline(true);
  await page.reload();
  await expect(button(page, 'Start')).toBeVisible();

  await button(page, 'Settings').click();
  for (const [theme, background] of [
    ['Dark', 'rgb(22, 21, 19)'],
    ['Light', 'rgb(251, 249, 244)'],
    ['E-ink', 'rgb(255, 255, 255)'],
  ] as const) {
    await page.getByRole('radio', { name: theme, exact: true }).click();
    await expect(page.locator('body')).toHaveCSS('background-color', background);
  }
  await button(page, 'Close').click();
  await page.getByRole('radio', { name: 'Bahasa Indonesia' }).click();
  await expect(button(page, 'Mulai')).toBeVisible();
  await begin(page);

  await advance(page, 85);
  await expect(page.locator('.context')).toHaveText('Penutup');
  await button(page, 'Selesai').click();
  await expect(button(page, 'Mulai')).toBeVisible();
});

/** Serves a copy of the build that can be replaced by a second version. */
async function serveBuild() {
  const root = mkdtempSync(join(tmpdir(), 'rosary-'));
  cpSync('dist', root, { recursive: true });
  const types: Record<string, string> = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
  };
  // Served from a subfolder, which also checks that all URLs are relative.
  const server = createServer((request, response) => {
    const path = request.url!.replace(/^\/app\//, '').replace(/\?.*$/, '') || 'index.html';
    try {
      const body = readFileSync(join(root, path));
      response.setHeader('content-type', types[extname(path)] ?? 'application/octet-stream');
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, 'localhost', resolve));
  const edit = (file: string, from: string | RegExp, to: string) =>
    writeFileSync(join(root, file), readFileSync(join(root, file), 'utf8').replace(from, to));

  return {
    url: `http://localhost:${(server.address() as AddressInfo).port}/app/`,
    publish() {
      edit('index.html', '<title>', '<meta name="test-version" /><title>');
      edit('sw.js', /(url:"index\.html",revision:")\w+/, '$1new');
    },
    close() {
      server.close();
      rmSync(root, { recursive: true });
    },
  };
}

const newVersion = (page: Page) => page.locator('meta[name="test-version"]');

/** What the browser reports when the user comes back to the app. */
const returnToApp = (page: Page) =>
  page.evaluate(() => void document.dispatchEvent(new Event('visibilitychange')));

test('an update waits until the rosary is over', async ({ page }) => {
  const site = await serveBuild();
  try {
    await page.goto(site.url);
    await cached(page);
    await begin(page);
    await advance(page, 3);
    const context = await page.locator('main').innerText();

    site.publish();
    await returnToApp(page);
    await page.waitForFunction(
      async () => !!(await navigator.serviceWorker.getRegistration())?.waiting,
    );
    await returnToApp(page);
    await page.reload();
    await expect(page.locator('main')).toHaveText(context, { useInnerText: true });
    await expect(newVersion(page)).toHaveCount(0);

    await button(page, 'Settings').click();
    await button(page, 'Start again').click();
    await expect(newVersion(page)).toHaveCount(1);
    await expect(button(page, 'Start')).toBeVisible();
  } finally {
    site.close();
  }
});

test('an update is applied on the start screen, but the first visit does not reload', async ({
  page,
}) => {
  const site = await serveBuild();
  let loads = 0;
  page.on('load', () => loads++);
  try {
    await page.goto(site.url);
    await cached(page);
    await page.waitForTimeout(500);
    expect(loads).toBe(1);

    site.publish();
    await returnToApp(page);
    await expect(newVersion(page)).toHaveCount(1);
    await expect(button(page, 'Start')).toBeVisible();
    await page.waitForTimeout(500);
    expect(loads).toBe(2);
  } finally {
    site.close();
  }
});
