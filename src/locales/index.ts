import type { LocalePack } from './types';

interface LocaleEntry {
  /** The language's own name for itself. */
  label: string;
  /** Browser language codes that select this pack. */
  codes: readonly string[];
  load: () => Promise<{ default: LocalePack }>;
}

/** To add a language, add its file and one entry here. */
export const LOCALES: Readonly<Record<string, LocaleEntry>> = {
  en: { label: 'English', codes: ['en'], load: () => import('./en') },
  // 'in' is the old code for Indonesian, still reported by some devices.
  id: { label: 'Bahasa Indonesia', codes: ['id', 'in'], load: () => import('./id') },
};

export const FALLBACK_LOCALE = 'en';

/** The saved choice if it still exists, otherwise the browser's best match. */
export function resolveLocale(saved: string | null, browserLanguages: readonly string[]): string {
  if (saved !== null && Object.hasOwn(LOCALES, saved)) return saved;
  for (const language of browserLanguages) {
    const code = language.toLowerCase().split('-')[0]!;
    const match = Object.keys(LOCALES).find((id) => LOCALES[id]!.codes.includes(code));
    if (match) return match;
  }
  return FALLBACK_LOCALE;
}

export async function loadLocale(id: string): Promise<LocalePack> {
  return (await LOCALES[id]!.load()).default;
}
