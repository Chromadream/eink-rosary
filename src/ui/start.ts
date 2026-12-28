import './start.css';
import { MYSTERY_SETS, type MysterySet } from '../core/mysteries';
import { LOCALES } from '../locales';
import type { LocalePack } from '../locales/types';
import { button, choices, keepFocus } from './controls';

export interface StartView {
  pack: LocalePack;
  localeId: string;
  mysterySet: MysterySet;
}

export interface StartActions {
  start: () => void;
  settings: () => void;
  chooseLocale: (id: string) => void;
  chooseMysteries: (set: MysterySet) => void;
}

/** Shown before a rosary: picks the language and the mysteries. */
export function createStartScreen(root: HTMLElement, actions: StartActions) {
  const title = document.createElement('h1');
  const settings = button('', actions.settings);
  const header = document.createElement('header');
  header.append(title, settings);

  const main = document.createElement('main');
  main.className = 'start';

  const start = document.createElement('button');
  start.className = 'next';
  const footer = document.createElement('footer');
  footer.append(start);

  // A form keeps these radio groups apart from any others on the page.
  const screen = document.createElement('form');
  screen.className = 'screen';
  screen.append(header, main, footer);
  screen.addEventListener('submit', (event) => {
    event.preventDefault();
    actions.start();
  });

  return {
    render({ pack, localeId, mysterySet }: StartView) {
      const { ui } = pack;
      title.textContent = ui.appName;
      settings.textContent = ui.settings;
      start.textContent = ui.start;
      const { scrollTop } = main;
      keepFocus(main, () =>
        main.replaceChildren(
          choices(
            'locale',
            ui.language,
            Object.entries(LOCALES).map(([id, { label }]) => [id, label] as const),
            localeId,
            actions.chooseLocale,
          ),
          choices(
            'mysteries',
            ui.mysteries,
            MYSTERY_SETS.map((set) => [set, pack.mysteries[set].name] as const),
            mysterySet,
            (set) => actions.chooseMysteries(set as MysterySet),
          ),
        ),
      );
      if (!screen.isConnected) root.replaceChildren(screen);
      main.scrollTop = scrollTop;
    },
  };
}
