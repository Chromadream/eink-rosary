import './ui/base.css';
import { mysteriesFor, type MysterySet } from './core/mysteries';
import { buildSteps, indexOf } from './core/sequence';
import { createStore, type Settings } from './core/store';
import { loadLocale, resolveLocale } from './locales';
import { applyTheme, resolveTheme, THEMES } from './themes';
import { listenForKeys } from './ui/keys';
import { createPrayerScreen } from './ui/prayer';
import { createStartScreen } from './ui/start';
import { watchForUpdates } from './update';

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
/** Whether a rosary is in progress. If not, the start screen is shown. */
let started = progress !== null;
/** Until the user picks mysteries, the start screen follows the calendar. */
let picked = false;

/** Whether a reload would go unnoticed. Picked mysteries are not saved. */
const isIdle = () => !started && !picked && !document.querySelector('dialog[open]');

const root = document.querySelector<HTMLElement>('#app')!;
const prayerScreen = createPrayerScreen(root, {
  next,
  back,
  settings: () => void showSettings(),
});
const startScreen = createStartScreen(root, {
  start: () => goTo(0),
  settings: () => void showSettings(),
  chooseLocale: (locale) => void changeSettings({ locale }),
  chooseMysteries,
});

function render() {
  document.documentElement.lang = localeId;
  document.title = pack.ui.appName;
  if (!started) {
    startScreen.render({ pack, localeId, mysterySet });
    return;
  }
  const drawBeads = THEMES[themeId()]!.beads ? beads?.drawBeads : undefined;
  prayerScreen.render({ pack, mysterySet, steps, index, showText: settings, drawBeads });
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

/** Returns to the start screen. */
function restart() {
  started = false;
  picked = false;
  index = 0;
  mysterySet = mysteriesFor(new Date());
  update();
  updates?.check();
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
  picked = true;
  update();
}

/** Only offered on the start screen, so there is no place to carry over. */
async function changeLocale(id: string) {
  pack = await loadLocale(id);
  steps = buildSteps(pack.form);
  localeId = id;
}

async function changeSettings(patch: Partial<Settings>) {
  if (patch.locale) {
    try {
      await changeLocale(patch.locale);
    } catch {
      // Offline before this language was cached: show the current one again.
      render();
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
  openSettings(() => ({ pack, settings, started }), {
    change: changeSettings,
    restart,
    closed: () => updates?.apply(),
  });
}

render();
listenForKeys({ enabled: () => started, next, back, turnPage: prayerScreen.turnPage });
prefersDark.addEventListener('change', () => void showTheme().then(render));

// After the first prayer is on screen, so the download does not delay it.
const updates =
  import.meta.env.PROD && 'serviceWorker' in navigator ? watchForUpdates(isIdle) : undefined;

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updates?.check();
  // Left open overnight on the start screen: pick up the new day's mysteries.
  const today = mysteriesFor(new Date());
  if (document.hidden || started || picked || mysterySet === today) return;
  mysterySet = today;
  render();
});
