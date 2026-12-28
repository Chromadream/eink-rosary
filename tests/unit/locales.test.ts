import { describe, expect, it } from 'vitest';
import { MYSTERY_SETS } from '../../src/core/mysteries';
import { buildSteps } from '../../src/core/sequence';
import { loadLocale, LOCALES, resolveLocale } from '../../src/locales';

describe.each(Object.keys(LOCALES))('%s pack', (id) => {
  it('has text for every prayer it uses', async () => {
    const pack = await loadLocale(id);
    for (const step of buildSteps(pack.form)) {
      if (step.id === 'mystery') continue;
      expect(pack.prayers[step.id]?.name, step.id).toBeTruthy();
      expect(pack.prayers[step.id]?.text, step.id).toBeTruthy();
    }
  });

  it('has 53 Hail Marys and announces five mysteries', async () => {
    const steps = buildSteps((await loadLocale(id)).form);
    expect(steps.filter((s) => s.id === 'hailMary')).toHaveLength(53);
    expect(steps.filter((s) => s.id === 'mystery')).toHaveLength(5);
  });

  it('names twenty different mysteries', async () => {
    const { mysteries } = await loadLocale(id);
    expect(new Set(MYSTERY_SETS.flatMap((set) => mysteries[set].titles)).size).toBe(20);
  });
});

it('has 80 steps in English', async () => {
  expect(buildSteps((await loadLocale('en')).form)).toHaveLength(80);
});

describe('resolveLocale', () => {
  it('prefers a valid saved choice', () => {
    expect(resolveLocale('en', ['id'])).toBe('en');
  });

  it('ignores a saved choice that no longer exists', () => {
    expect(resolveLocale('toString', ['en-GB'])).toBe('en');
  });

  it('falls back to English', () => {
    expect(resolveLocale(null, ['fr-FR'])).toBe('en');
    expect(resolveLocale(null, [])).toBe('en');
  });
});
