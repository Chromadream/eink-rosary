export const MYSTERY_SETS = ['joyful', 'luminous', 'sorrowful', 'glorious'] as const;
export type MysterySet = (typeof MYSTERY_SETS)[number];

/** Sunday first, matching Date.getDay(). */
const BY_WEEKDAY: readonly MysterySet[] = [
  'glorious',
  'joyful',
  'sorrowful',
  'glorious',
  'luminous',
  'sorrowful',
  'joyful',
];

/** The customary mysteries for a day, in the device's own time zone. */
export function mysteriesFor(date: Date): MysterySet {
  return BY_WEEKDAY[date.getDay()]!;
}
