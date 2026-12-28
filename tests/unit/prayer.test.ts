import { expect, it } from 'vitest';
import { buildSteps } from '../../src/core/sequence';
import pack from '../../src/locales/en';
import { describeStep } from '../../src/ui/prayer';

const steps = buildSteps(pack.form);
const at = (index: number, showText = { prayerText: true }) =>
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

it('hides only the words of other prayers when prayer text is off', () => {
  steps.forEach((step, i) => {
    const on = at(i);
    const off = at(i, { prayerText: false });
    if (step.id === 'hailMary' || step.id === 'mystery') expect(off).toEqual(on);
    else expect(off).toEqual({ ...on, text: '' });
  });
});
