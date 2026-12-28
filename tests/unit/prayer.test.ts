import { describe, expect, it } from 'vitest';
import { buildSteps } from '../../src/core/sequence';
import pack from '../../src/locales/en';
import indonesian from '../../src/locales/id';
import { describeStep } from '../../src/ui/prayer';

const steps = buildSteps(pack.form);
const at = (index: number, showText = { prayerText: true, hailMaryText: true }) =>
  describeStep({ pack, mysterySet: 'joyful', steps, index, showText });

it('names the section in the opening and closing', () => {
  expect(at(0)).toMatchObject({ context: 'Opening', title: 'Sign of the Cross', count: '' });
  expect(at(79)).toMatchObject({ context: 'Closing', title: 'Sign of the Cross' });
});

it('gives the three opening Hail Marys their intentions', () => {
  expect([3, 4, 5].map((i) => at(i).context)).toEqual(pack.intentions);
});

it('announces the mystery and keeps it in view through the decade', () => {
  expect(at(21)).toEqual({ context: 'Mystery 2 / 5', title: 'The Visitation' });
  expect(at(26)).toMatchObject({
    context: '2. The Visitation',
    title: 'Hail Mary',
    count: '4 / 10',
  });
});

it.each([
  [true, true],
  [true, false],
  [false, true],
  [false, false],
])('prayer text %s, Hail Mary text %s: hides only those words', (prayerText, hailMaryText) => {
  steps.forEach((step, i) => {
    const all = at(i);
    const shown = at(i, { prayerText, hailMaryText });
    const visible = step.id === 'hailMary' ? hailMaryText : prayerText;
    if (step.id === 'mystery' || visible) expect(shown).toEqual(all);
    else expect(shown).toEqual({ ...all, text: '' });
  });
});

describe('Indonesian Hail Marys', () => {
  const steps = buildSteps(indonesian.form);
  const hailMarys = (section: 'opening' | 'decade', hailMaryText = true) =>
    steps.flatMap((step, index) =>
      step.section === section && step.id === 'hailMary'
        ? [
            describeStep({
              pack: indonesian,
              mysterySet: 'joyful',
              steps,
              index,
              showText: { prayerText: true, hailMaryText },
            }),
          ]
        : [],
    );
  const words = indonesian.prayers.hailMary!.text;

  it('begins the three opening ones with their greetings', () => {
    expect(hailMarys('opening').map(({ context, text }) => [context, text])).toEqual([
      ['Pembukaan', `Salam, Putri Allah Bapa,\n${words}`],
      ['Pembukaan', `Salam, Bunda Allah Putra,\n${words}`],
      ['Pembukaan', `Salam, Mempelai Allah Roh Kudus,\n${words}`],
    ]);
  });

  it('has no greeting in the decades', () => {
    expect(new Set(hailMarys('decade').map(({ text }) => text))).toEqual(new Set([words]));
  });

  it('hides the greeting with the words', () => {
    expect(hailMarys('opening', false).map(({ text }) => text)).toEqual(['', '', '']);
  });
});
