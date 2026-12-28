import dark from './dark.css?url';
import eink from './eink.css?url';
import light from './light.css?url';

interface ThemeEntry {
  /** Used when a language has no name of its own for the theme. */
  label: string;
  href: string;
  /** Matches --bg; colours the browser and system bars. */
  background: string;
  /** Whether to load and show the bead indicator. */
  beads: boolean;
}

/** To add a theme, add its file and one entry here. Only the active file loads. */
export const THEMES: Readonly<Record<string, ThemeEntry>> = {
  light: { label: 'Light', href: light, background: '#fbf9f4', beads: true },
  dark: { label: 'Dark', href: dark, background: '#161513', beads: true },
  eink: { label: 'E-ink', href: eink, background: '#ffffff', beads: false },
};

export const AUTO = 'auto';

/** The theme to show for a setting. 'auto' and unknown values follow the device. */
export function resolveTheme(setting: string, prefersDark: boolean): string {
  if (Object.hasOwn(THEMES, setting)) return setting;
  return prefersDark ? 'dark' : 'light';
}

let current: HTMLLinkElement | null = null;

/** Loads a theme, then drops the previous one, so the page is never unstyled. */
export async function applyTheme(id: string): Promise<void> {
  const theme = THEMES[id]!;
  if (current?.dataset.theme === id) return;

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = theme.href;
  link.dataset.theme = id;
  const previous = current;
  current = link;
  const loaded = await new Promise<boolean>((resolve) => {
    link.onload = () => resolve(true);
    link.onerror = () => resolve(false);
    document.head.append(link);
  });

  if (!loaded || current !== link) {
    // Failed, or a newer choice was made while this one was loading.
    link.remove();
    if (current === link) current = previous;
    return;
  }
  document.querySelectorAll('link[data-theme]').forEach((other) => {
    if (other !== link) other.remove();
  });
  document.documentElement.style.background = '';
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = theme.background;
}
