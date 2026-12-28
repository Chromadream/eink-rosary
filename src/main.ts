import './ui/base.css';
import { mysteriesFor } from './core/mysteries';
import { buildSteps, indexOf } from './core/sequence';
import { createStore } from './core/store';
import { loadLocale, resolveLocale } from './locales';
import { applyTheme, resolveTheme, THEMES } from './themes';
import { listenForKeys } from './ui/keys';
import { createPrayerScreen } from './ui/prayer';

const store = createStore(() => localStorage);
const settings = store.loadSettings();
const progress = store.loadProgress();

const localeId = resolveLocale(settings.locale, navigator.languages);
const prefersDark = matchMedia('(prefers-color-scheme: dark)');
const themeId = () => resolveTheme(settings.theme, prefersDark.matches);
let beads: typeof import('./ui/beads') | undefined;

async function showTheme() {
  const id = themeId();
  const [module] = await Promise.all([
    // Optional decoration: carry on without it if it cannot be loaded.
    THEMES[id]!.beads ? import('./ui/beads').catch(() => undefined) : undefined,
    applyTheme(id),
  ]);
  beads ??= module;
}

const [pack] = await Promise.all([loadLocale(localeId), showTheme()]);
const steps = buildSteps(pack.form);

let mysterySet = progress?.mysterySet ?? mysteriesFor(new Date());
let index = progress ? Math.max(0, indexOf(steps, progress.position)) : 0;
/** Until the first step is taken, the mysteries follow the calendar. */
let started = progress !== null;

const screen = createPrayerScreen(document.querySelector<HTMLElement>('#app')!, { next, back });

function render() {
  document.documentElement.lang = localeId;
  document.title = pack.ui.appName;
  const drawBeads = THEMES[themeId()]!.beads ? beads?.drawBeads : undefined;
  screen.render({ pack, mysterySet, steps, index, drawBeads });
}

function save() {
  store.saveProgress(started ? { mysterySet, position: steps[index]! } : null);
}

function goTo(target: number) {
  started = true;
  index = target;
  save();
  render();
}

function restart() {
  started = false;
  index = 0;
  mysterySet = mysteriesFor(new Date());
  save();
  render();
}

function next() {
  if (index === steps.length - 1) restart();
  else goTo(index + 1);
}

function back() {
  if (index > 0) goTo(index - 1);
}

render();
listenForKeys({ next, back });
prefersDark.addEventListener('change', () => void showTheme().then(render));

// Left open overnight without starting: pick up the new day's mysteries.
document.addEventListener('visibilitychange', () => {
  const today = mysteriesFor(new Date());
  if (document.hidden || started || mysterySet === today) return;
  mysterySet = today;
  render();
});
