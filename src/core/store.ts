import { MYSTERY_SETS, type MysterySet } from './mysteries';
import type { Position } from './types';

export interface Settings {
  /** null until the user picks one; the app then follows the browser. */
  locale: string | null;
  theme: string;
  /** Show the words of every prayer except the Hail Mary. */
  prayerText: boolean;
  /** Show the words of the Hail Mary. */
  hailMaryText: boolean;
}

export interface Progress {
  mysterySet: MysterySet;
  position: Position;
}

export const DEFAULT_SETTINGS: Settings = {
  locale: null,
  theme: 'auto',
  prayerText: true,
  hailMaryText: true,
};

// index.html also reads the settings key, to set the first background colour.
const SETTINGS_KEY = 'rosary.settings';
const PROGRESS_KEY = 'rosary.progress';

type Fields = Record<string, unknown>;
const isObject = (value: unknown): value is Fields => typeof value === 'object' && value !== null;

function parseSettings(raw: unknown): Settings {
  const value = isObject(raw) ? raw : {};
  return {
    locale: typeof value.locale === 'string' ? value.locale : DEFAULT_SETTINGS.locale,
    theme: typeof value.theme === 'string' ? value.theme : DEFAULT_SETTINGS.theme,
    prayerText:
      typeof value.prayerText === 'boolean' ? value.prayerText : DEFAULT_SETTINGS.prayerText,
    hailMaryText:
      typeof value.hailMaryText === 'boolean' ? value.hailMaryText : DEFAULT_SETTINGS.hailMaryText,
  };
}

function parseProgress(raw: unknown): Progress | null {
  if (!isObject(raw) || !isObject(raw.position)) return null;
  const { section, decade, id, occurrence } = raw.position;
  const valid =
    MYSTERY_SETS.includes(raw.mysterySet as MysterySet) &&
    typeof section === 'string' &&
    typeof id === 'string' &&
    Number.isInteger(decade) &&
    Number.isInteger(occurrence);
  if (!valid) return null;
  return {
    mysterySet: raw.mysterySet as MysterySet,
    // An unknown section or prayer is harmless: looking it up finds nothing.
    position: { section, decade, id, occurrence } as Position,
  };
}

/** Saves to the device. The app keeps working if storage is blocked or full. */
export function createStore(getStorage: () => Storage) {
  const read = (key: string): unknown => {
    try {
      return JSON.parse(getStorage().getItem(key) ?? 'null');
    } catch {
      return null;
    }
  };
  const write = (key: string, value: unknown) => {
    try {
      if (value === null) getStorage().removeItem(key);
      else getStorage().setItem(key, JSON.stringify(value));
    } catch {
      // Nothing to recover: the current session still has the value.
    }
  };
  return {
    loadSettings: () => parseSettings(read(SETTINGS_KEY)),
    saveSettings: (settings: Settings) => write(SETTINGS_KEY, settings),
    loadProgress: () => parseProgress(read(PROGRESS_KEY)),
    saveProgress: (progress: Progress | null) => write(PROGRESS_KEY, progress),
  };
}
