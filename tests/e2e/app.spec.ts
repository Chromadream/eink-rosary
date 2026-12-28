import { expect, test } from '@playwright/test';
import { advance, assetNames, button, setSettings } from './helpers';

const heading = 'main h1';

test.describe('loading', () => {
  test.use({ serviceWorkers: 'block' });

  test('light English loads nothing else', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator(heading)).toHaveText('Sign of the Cross');
    const names = await assetNames(page);
    expect(names).toEqual(expect.arrayContaining(['en', 'light', 'beads']));
    for (const other of ['id', 'dark', 'eink', 'settings']) expect(names).not.toContain(other);
  });

  test('e-ink Indonesian loads no beads', async ({ page }) => {
    await setSettings(page, { locale: 'id', theme: 'eink' });
    await page.goto('/');
    await expect(page.locator(heading)).toHaveText('Tanda Salib');
    await advance(page, 12);
    await expect(page.locator('.count')).toHaveText('3 / 10');
    await expect(page.locator('.beads')).toBeHidden();
    const names = await assetNames(page);
    expect(names).toEqual(expect.arrayContaining(['id', 'eink']));
    for (const other of ['en', 'dark', 'light', 'beads']) expect(names).not.toContain(other);
  });

  test('dark background is set before any script or theme loads', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.route('**/assets/**', (route) => route.abort());
    await page.goto('/');
    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(22, 21, 19)');
  });
});

test.describe('Indonesian browser', () => {
  test.use({ locale: 'id-ID' });
  test('starts in Indonesian', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  });
});

test('auto theme follows the device while open', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(251, 249, 244)');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(22, 21, 19)');
  await expect(page.locator('link[data-theme]')).toHaveCount(1);
});

test('moves by tap, button and key', async ({ page }) => {
  await page.goto('/');
  await expect(button(page, 'Back')).toBeHidden();
  await page.locator('main').tap();
  await expect(page.locator(heading)).toHaveText('Apostles’ Creed');
  await button(page, 'Next').tap();
  await expect(page.locator(heading)).toHaveText('Our Father');
  // Focus is on Next here: Space must move one step, not two.
  await page.keyboard.press('Space');
  await expect(page.locator('.count')).toHaveText('1 / 3');
  await page.keyboard.press('PageUp');
  await expect(page.locator(heading)).toHaveText('Our Father');
  await button(page, 'Back').tap();
  await expect(page.locator(heading)).toHaveText('Apostles’ Creed');
});

test('settings: the two text toggles are independent and persist', async ({ page }) => {
  await page.goto('/');
  await advance(page, 24); // Second decade, second Hail Mary.
  const text = page.locator('.text');
  const toggle = async (name: string) => {
    await button(page, 'Settings').click();
    await page.getByRole('checkbox', { name }).click();
    await button(page, 'Close').click();
  };
  await expect(page.locator(heading)).toHaveText('Hail Mary');
  await toggle('Show Hail Mary text');
  await expect(text).toBeHidden();
  await expect(page.locator('.context')).toHaveText('2. The Visitation');
  await expect(page.locator('.count')).toHaveText('2 / 10');
  await page.reload();
  await expect(page.locator('.count')).toHaveText('2 / 10');
  await expect(text).toBeHidden();
  await advance(page, 9);
  await expect(page.locator(heading)).toHaveText('Glory Be');
  await expect(text).toBeVisible();
  await toggle('Show prayer text');
  await expect(text).toBeHidden();
  await toggle('Show Hail Mary text');
  await expect(text).toBeHidden();
  await page.keyboard.press('ArrowLeft');
  await expect(text).toBeVisible();
});

test('switching language keeps the place, even from Terpujilah', async ({ page }) => {
  await setSettings(page, { locale: 'id' });
  await page.goto('/');
  await advance(page, 21);
  await expect(page.locator(heading)).toHaveText('Terpujilah');
  await button(page, 'Pengaturan').click();
  await page.getByRole('radio', { name: 'English' }).click();
  await expect(page.getByRole('radio', { name: 'English' })).toBeFocused();
  await button(page, 'Close').click();
  await expect(page.locator(heading)).toHaveText('Glory Be');
  await expect(page.locator('.context')).toContainText('1. ');
  await page.reload();
  await expect(page.locator(heading)).toHaveText('Glory Be');
});

test('choosing mysteries and starting again', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 0, 4, 12)); // A Monday.
  await page.goto('/');
  await expect(page.locator('.set')).toHaveText('Joyful Mysteries');
  await button(page, 'Settings').click();
  await page.getByRole('radio', { name: 'Glorious Mysteries' }).click();
  await button(page, 'Close').click();
  await advance(page, 7);
  await expect(page.locator(heading)).toHaveText('The Resurrection');
  await button(page, 'Settings').click();
  await button(page, 'Start again').click();
  await expect(page.locator('.set')).toHaveText('Joyful Mysteries');
  await expect(page.locator(heading)).toHaveText('Sign of the Cross');
});

test('page keys show all of a long prayer before moving on', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await setSettings(page, { theme: 'eink' });
  await page.goto('/');
  await advance(page, 1);
  const main = page.locator('main');
  const atEnd = () =>
    main.evaluate((el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 1);
  await expect(page.locator('footer')).toHaveClass('more');
  let presses = 0;
  while (!(await atEnd())) {
    expect(++presses).toBeLessThan(10);
    await page.keyboard.press('PageDown');
    await expect(page.locator(heading)).toHaveText('Apostles’ Creed');
  }
  expect(presses).toBeGreaterThan(0);
  await expect(page.locator('footer')).not.toHaveClass('more');
  await page.keyboard.press('PageDown');
  await expect(page.locator(heading)).toHaveText('Our Father');
});

for (const locale of ['en', 'id']) {
  for (const theme of ['light', 'eink']) {
    test(`${locale} ${theme}: every screen fits a small phone`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 });
      await setSettings(page, { locale, theme });
      for (const mysterySet of ['joyful', 'luminous', 'sorrowful', 'glorious']) {
        await page.goto('/');
        await page.evaluate(
          (value) => localStorage.setItem('rosary.progress', value),
          JSON.stringify({
            mysterySet,
            position: { section: 'opening', decade: 0, id: 'signOfCross', occurrence: 1 },
          }),
        );
        await page.reload();
        await page.locator(heading).waitFor();
        const result = await page.evaluate(() => {
          const main = document.querySelector('main')!;
          const next = document.querySelector('.next')!;
          const tooWide: string[] = [];
          let screens = 0;
          for (; screens < 100; screens++) {
            const fits =
              document.documentElement.scrollWidth <= innerWidth &&
              main.scrollWidth <= main.clientWidth &&
              next.getBoundingClientRect().bottom <= innerHeight;
            if (!fits) tooWide.push(document.querySelector('h1')!.textContent!);
            if (['Finish', 'Selesai'].includes(next.textContent!)) break;
            dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
          }
          return { tooWide, screens: screens + 1 };
        });
        expect(result).toEqual({ tooWide: [], screens: locale === 'en' ? 80 : 86 });
      }
    });
  }
}
