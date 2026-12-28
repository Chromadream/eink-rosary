import { describe, expect, it } from 'vitest';
import { beadProgress, buildSteps, indexOf, translateIndex } from '../../src/core/sequence';
import type { PrayerForm, StepId } from '../../src/core/types';

const tenHailMarys = Array<StepId>(10).fill('hailMary');
const short: PrayerForm = {
  opening: ['creed', 'hailMary', 'hailMary', 'hailMary', 'gloryBe'],
  decade: ['mystery', 'ourFather', ...tenHailMarys, 'gloryBe', 'fatima'],
  closing: ['signOfCross'],
};
const long: PrayerForm = {
  ...short,
  opening: [...short.opening, 'blessedBe'],
  decade: ['mystery', 'ourFather', ...tenHailMarys, 'gloryBe', 'blessedBe', 'fatima'],
};
const shortSteps = buildSteps(short);
const longSteps = buildSteps(long);

describe('buildSteps', () => {
  it('repeats the decade five times', () => {
    expect(shortSteps).toHaveLength(5 + 14 * 5 + 1);
    expect(shortSteps.filter((s) => s.id === 'mystery').map((s) => s.decade)).toEqual([
      0, 1, 2, 3, 4,
    ]);
  });

  it('counts repeated prayers within a group', () => {
    expect(shortSteps[3]).toMatchObject({ id: 'hailMary', occurrence: 3, total: 3 });
    expect(shortSteps[7]).toMatchObject({ id: 'hailMary', occurrence: 1, total: 10 });
  });
});

describe('translateIndex', () => {
  it('keeps every prayer that both forms share', () => {
    shortSteps.forEach((step, i) => {
      expect(longSteps[translateIndex(shortSteps, i, longSteps)]).toEqual(step);
    });
  });

  it('falls back to the prayer before one the other form lacks', () => {
    for (const [i, step] of longSteps.entries()) {
      if (step.id !== 'blessedBe') continue;
      expect(shortSteps[translateIndex(longSteps, i, shortSteps)]).toMatchObject({
        id: 'gloryBe',
        section: step.section,
        decade: step.decade,
      });
    }
  });
});

it('reports a missing position', () => {
  expect(
    indexOf(shortSteps, { section: 'opening', decade: 0, id: 'blessedBe', occurrence: 1 }),
  ).toBe(-1);
});

it('tracks beads through a decade', () => {
  expect(beadProgress(shortSteps, 6)).toEqual({ filled: 0, total: 10 });
  expect(beadProgress(shortSteps, 7)).toEqual({ filled: 1, total: 10 });
  expect(beadProgress(shortSteps, 18)).toEqual({ filled: 10, total: 10 });
  expect(beadProgress(shortSteps, shortSteps.length - 1)).toEqual({ filled: 0, total: 0 });
});
