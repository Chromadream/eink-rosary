import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { expect, test } from '@playwright/test';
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

test('an update waits until the app is closed', async ({ context }) => {
  const root = mkdtempSync(join(tmpdir(), 'rosary-'));
  cpSync('dist', root, { recursive: true });
  const types: Record<string, string> = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
  };
  // Served from a subfolder, which also checks that all URLs are relative.
  const server = createServer((request, response) => {
    const path = request.url!.replace(/^\/app\//, '') || 'index.html';
    try {
      const body = readFileSync(join(root, path));
      response.setHeader('content-type', types[extname(path)] ?? 'application/octet-stream');
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, 'localhost', resolve));
  const url = `http://localhost:${(server.address() as AddressInfo).port}/app/`;
  const version = 'meta[name="test-version"]';

  try {
    const page = await context.newPage();
    await page.goto(url);
    await cached(page);

    // Publish a second build.
    const html = join(root, 'index.html');
    const worker = join(root, 'sw.js');
    writeFileSync(
      html,
      readFileSync(html, 'utf8').replace('<title>', '<meta name="test-version" /><title>'),
    );
    writeFileSync(
      worker,
      readFileSync(worker, 'utf8').replace(/(url:"index\.html",revision:")\w+/, '$1new'),
    );

    await page.evaluate(async () => {
      const registration = (await navigator.serviceWorker.getRegistration())!;
      await registration.update();
      while (!registration.waiting) await new Promise((resolve) => setTimeout(resolve, 50));
    });
    await page.reload();
    await expect(button(page, 'Start')).toBeVisible();
    await expect(page.locator(version)).toHaveCount(0);

    await page.close();
    await expect(async () => {
      const reopened = await context.newPage();
      await reopened.goto(url);
      const count = await reopened.locator(version).count();
      await reopened.close();
      expect(count).toBe(1);
    }).toPass({ timeout: 8000 });
  } finally {
    server.close();
    rmSync(root, { recursive: true });
  }
});
