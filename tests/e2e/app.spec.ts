import { expect, test, type Page } from '@playwright/test';
import { advance, assetNames, begin, button, setSettings } from './helpers';

const heading = 'main h1';

test.describe('loading', () => {
  test.use({ serviceWorkers: 'block' });

  test('light English loads nothing else', async ({ page }) => {
    await page.goto('/');
    await begin(page);
    await expect(page.locator(heading)).toHaveText('Sign of the Cross');
    const names = await assetNames(page);
    expect(names).toEqual(expect.arrayContaining(['en', 'light', 'beads']));
    for (const other of ['id', 'dark', 'eink', 'settings']) expect(names).not.toContain(other);
  });

  test('e-ink Indonesian loads no beads', async ({ page }) => {
    await setSettings(page, { locale: 'id', theme: 'eink' });
    await page.goto('/');
    await begin(page);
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
  await begin(page);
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
  await begin(page);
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
  await begin(page);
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

test.describe('start screen', () => {
  const radio = (page: Page, name: string) => page.getByRole('radio', { name });

  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date(2027, 0, 4, 12)); // A Monday.
    await page.goto('/');
  });

  test('suggests the mysteries of the day and uses the ones picked', async ({ page }) => {
    await expect(radio(page, 'English')).toBeChecked();
    await expect(radio(page, 'Joyful Mysteries')).toBeChecked();
    await radio(page, 'Glorious Mysteries').click();
    await begin(page);
    await expect(page.locator('.set')).toHaveText('Glorious Mysteries');
    await advance(page, 7);
    await expect(page.locator(heading)).toHaveText('The Resurrection');
  });

  test('changes language at once and remembers it', async ({ page }) => {
    await radio(page, 'Glorious Mysteries').click();
    await radio(page, 'Bahasa Indonesia').click();
    await expect(button(page, 'Mulai')).toBeVisible();
    await expect(radio(page, 'Bahasa Indonesia')).toBeFocused();
    await expect(radio(page, 'Peristiwa Mulia')).toBeChecked();
    await page.reload();
    await expect(button(page, 'Mulai')).toBeVisible();
    await begin(page);
    await expect(page.locator(heading)).toHaveText('Tanda Salib');
  });

  test('is skipped while a rosary is in progress', async ({ page }) => {
    await begin(page);
    await page.reload();
    await expect(page.locator(heading)).toHaveText('Sign of the Cross');
    await advance(page, 2);
    await page.reload();
    await expect(page.locator(heading)).toHaveText('Our Father');
  });

  test('returns after finishing or starting again', async ({ page }) => {
    await radio(page, 'Glorious Mysteries').click();
    await begin(page);
    await advance(page, 79);
    await button(page, 'Finish').click();
    await expect(radio(page, 'Joyful Mysteries')).toBeChecked();
    await begin(page);
    await advance(page, 3);
    await button(page, 'Settings').click();
    await button(page, 'Start again').click();
    await expect(button(page, 'Start')).toBeVisible();
    await page.reload();
    await expect(button(page, 'Start')).toBeVisible();
  });

  test('leaves the keys to its own controls', async ({ page }) => {
    await radio(page, 'Joyful Mysteries').focus();
    await page.keyboard.press('ArrowRight');
    await expect(radio(page, 'Luminous Mysteries')).toBeChecked();
    await expect(radio(page, 'Luminous Mysteries')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(radio(page, 'Joyful Mysteries')).toBeChecked();
    await page.keyboard.press('PageDown');
    await expect(button(page, 'Start')).toBeVisible();
  });

  test('keeps its choices when settings are opened', async ({ page }) => {
    await radio(page, 'Glorious Mysteries').click();
    await button(page, 'Settings').click();
    await page.getByRole('radio', { name: 'E-ink' }).click();
    await button(page, 'Close').click();
    await expect(radio(page, 'English')).toBeChecked();
    await expect(radio(page, 'Glorious Mysteries')).toBeChecked();
  });
});

test('page keys show all of a long prayer before moving on', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await setSettings(page, { theme: 'eink' });
  await page.goto('/');
  await begin(page);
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
      await page.goto('/');
      const start = page.locator('.start');
      await expect(start).toBeVisible();
      expect(await start.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const settings = page.locator('header button');
      expect(await settings.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
      await expect(page.locator('footer .next')).toBeInViewport({ ratio: 1 });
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
