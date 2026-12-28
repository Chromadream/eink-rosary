import { expect, it } from 'vitest';
import { mysteriesFor } from '../../src/core/mysteries';

it.each([
  ['Sunday', 3, 'glorious'],
  ['Monday', 4, 'joyful'],
  ['Tuesday', 5, 'sorrowful'],
  ['Wednesday', 6, 'glorious'],
  ['Thursday', 7, 'luminous'],
  ['Friday', 8, 'sorrowful'],
  ['Saturday', 9, 'joyful'],
])('%s', (_day, date, expected) => {
  // 3 January 2027 is a Sunday. Check both ends of the local day.
  expect(mysteriesFor(new Date(2027, 0, date, 0, 0))).toBe(expected);
  expect(mysteriesFor(new Date(2027, 0, date, 23, 59))).toBe(expected);
});
