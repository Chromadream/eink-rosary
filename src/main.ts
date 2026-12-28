import './ui/base.css';
import { mysteriesFor, type MysterySet } from './core/mysteries';
import { buildSteps, indexOf, translateIndex } from './core/sequence';
import { createStore, type Settings } from './core/store';
import { loadLocale, resolveLocale } from './locales';
import { applyTheme, resolveTheme, THEMES } from './themes';
import { listenForKeys } from './ui/keys';
import { createPrayerScreen } from './ui/prayer';

const store = createStore(() => localStorage);
const prefersDark = matchMedia('(prefers-color-scheme: dark)');

let settings = store.loadSettings();
let localeId = resolveLocale(settings.locale, navigator.languages);
let beads: typeof import('./ui/beads') | undefined;

const themeId = () => resolveTheme(settings.theme, prefersDark.matches);

async function showTheme() {
  const id = themeId();
  const [module] = await Promise.all([
    // Optional decoration: carry on without it if it cannot be loaded.
    THEMES[id]!.beads ? import('./ui/beads').catch(() => undefined) : undefined,
    applyTheme(id),
  ]);
  beads ??= module;
}

let [pack] = await Promise.all([loadLocale(localeId), showTheme()]);
let steps = buildSteps(pack.form);

const progress = store.loadProgress();
let mysterySet = progress?.mysterySet ?? mysteriesFor(new Date());
let index = progress ? Math.max(0, indexOf(steps, progress.position)) : 0;
/** Until the user moves or picks mysteries, the mysteries follow the calendar. */
let started = progress !== null;

const screen = createPrayerScreen(document.querySelector<HTMLElement>('#app')!, {
  next,
  back,
  settings: () => void showSettings(),
});

function render() {
  document.documentElement.lang = localeId;
  document.title = pack.ui.appName;
  const drawBeads = THEMES[themeId()]!.beads ? beads?.drawBeads : undefined;
  screen.render({ pack, mysterySet, steps, index, showText: settings, drawBeads });
}

/** Saves and shows the current place. */
function update() {
  store.saveProgress(started ? { mysterySet, position: steps[index]! } : null);
  render();
}

function goTo(target: number) {
  started = true;
  index = target;
  update();
}

function restart() {
  started = false;
  index = 0;
  mysterySet = mysteriesFor(new Date());
  update();
}

function next() {
  if (index === steps.length - 1) restart();
  else goTo(index + 1);
}

function back() {
  if (index > 0) goTo(index - 1);
}

function chooseMysteries(set: MysterySet) {
  mysterySet = set;
  goTo(index);
}

async function changeLocale(id: string) {
  const newPack = await loadLocale(id);
  const newSteps = buildSteps(newPack.form);
  index = translateIndex(steps, index, newSteps);
  pack = newPack;
  steps = newSteps;
  localeId = id;
}

async function changeSettings(patch: Partial<Settings>) {
  if (patch.locale) {
    try {
      await changeLocale(patch.locale);
    } catch {
      // Offline before this language was cached: stay with the current one.
      return;
    }
  }
  settings = { ...settings, ...patch };
  store.saveSettings(settings);
  if (patch.theme) await showTheme();
  update();
}

async function showSettings() {
  const { openSettings } = await import('./ui/settings');
  openSettings(() => ({ pack, localeId, settings, mysterySet }), {
    change: changeSettings,
    chooseMysteries,
    restart,
  });
}

render();
listenForKeys({ next, back, turnPage: screen.turnPage });
prefersDark.addEventListener('change', () => void showTheme().then(render));

// Left open overnight without starting: pick up the new day's mysteries.
document.addEventListener('visibilitychange', () => {
  const today = mysteriesFor(new Date());
  if (document.hidden || started || mysterySet === today) return;
  mysterySet = today;
  render();
});

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // Without it the app still works online, so a failure needs no message.
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
