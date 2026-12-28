import type { Page } from '@playwright/test';

export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Leaves the start screen, in either language. */
export const begin = (page: Page) =>
  page.getByRole('button', { name: /^(Start|Mulai)$/ }).click();

/** Moves forward by keyboard once the app is ready, without waiting on each screen. */
export async function advance(page: Page, times: number) {
  await page.locator('main h1').waitFor();
  for (let i = 0; i < times; i++) await page.keyboard.press('ArrowRight');
}

export async function cached(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (navigator.serviceWorker.controller) return;
    await new Promise((resolve) =>
      navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }),
    );
  });
}

export function assetNames(page: Page) {
  return page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .map((entry) => /assets\/(\w+)-/.exec(entry.name)?.[1])
      .filter((name) => name !== undefined),
  );
}

export const setSettings = (page: Page, settings: object) =>
  page.addInitScript(
    (value) => {
      localStorage.getItem('rosary.settings') ??
        localStorage.setItem('rosary.settings', value);
    },
    JSON.stringify(settings),
  );
