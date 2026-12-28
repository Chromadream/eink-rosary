import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { resolveTheme, THEMES } from '../../src/themes';

it('follows the device on auto and for unknown values', () => {
  for (const setting of ['auto', 'removed', 'toString']) {
    expect(resolveTheme(setting, true)).toBe('dark');
    expect(resolveTheme(setting, false)).toBe('light');
  }
});

it('keeps an explicit choice', () => {
  expect(resolveTheme('light', true)).toBe('light');
  expect(resolveTheme('eink', true)).toBe('eink');
});

it.each(Object.keys(THEMES))('%s: registry background matches its stylesheet', (id) => {
  const css = readFileSync(`src/themes/${id}.css`, 'utf8');
  expect(css).toContain(`--bg: ${THEMES[id]!.background};`);
});
