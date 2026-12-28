import type { MysterySet } from '../core/mysteries';
import type { PrayerForm, PrayerId } from '../core/types';

export interface Prayer {
  name: string;
  /** Line breaks are kept on screen. */
  text: string;
}

type Five = readonly [string, string, string, string, string];

export interface LocalePack {
  form: PrayerForm;
  /** Every prayer that `form` uses. */
  prayers: Partial<Record<PrayerId, Prayer>>;
  mysteries: Record<MysterySet, { name: string; titles: Five }>;
  /** Intentions for the three opening Hail Marys, shown above the title. */
  intentions?: readonly [string, string, string];
  /** Greetings that begin the text of the three opening Hail Marys. */
  greetings?: readonly [string, string, string];
  ui: {
    appName: string;
    opening: string;
    closing: string;
    /** Shown before "1 / 5" when a mystery is announced. */
    mystery: string;
    /** Begins the rosary from the start screen. */
    start: string;
    back: string;
    next: string;
    finish: string;
    settings: string;
    close: string;
    language: string;
    theme: string;
    /** Theme names by id. A theme missing here shows its own default label. */
    themes: Readonly<Record<string, string>>;
    text: string;
    prayerText: string;
    hailMaryText: string;
    mysteries: string;
    restart: string;
  };
}
