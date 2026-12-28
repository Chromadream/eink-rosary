import './settings.css';
import type { Settings } from '../core/store';
import type { LocalePack } from '../locales/types';
import { AUTO, THEMES } from '../themes';
import { button, choices, keepFocus, toggles } from './controls';

export interface SettingsModel {
  pack: LocalePack;
  settings: Settings;
  /** Whether a rosary is in progress, so there is something to start again. */
  started: boolean;
}

export interface SettingsActions {
  change: (patch: Partial<Settings>) => Promise<void>;
  restart: () => void;
  closed: () => void;
}

export function openSettings(getModel: () => SettingsModel, actions: SettingsActions) {
  if (document.querySelector('dialog[open]')) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'settings';

  /** Applies a change, then redraws to match. */
  const change = async (patch: Partial<Settings>) => {
    await actions.change(patch);
    draw();
  };

  function draw() {
    const { pack, settings, started } = getModel();
    const { ui } = pack;

    const title = document.createElement('h1');
    title.id = 'settings-title';
    title.textContent = ui.settings;
    dialog.setAttribute('aria-labelledby', title.id);
    const header = document.createElement('header');
    header.append(
      title,
      button(ui.close, () => dialog.close()),
    );

    const screen = document.createElement('div');
    screen.className = 'screen';
    screen.append(
      header,
      choices(
        'theme',
        ui.theme,
        [AUTO, ...Object.keys(THEMES)].map(
          (id) => [id, ui.themes[id] ?? THEMES[id]?.label ?? id] as const,
        ),
        Object.hasOwn(THEMES, settings.theme) ? settings.theme : AUTO,
        (theme) => void change({ theme }),
      ),
      toggles(
        ui.text,
        [
          ['prayerText', ui.prayerText, settings.prayerText],
          ['hailMaryText', ui.hailMaryText, settings.hailMaryText],
        ],
        (name, on) => void change({ [name]: on }),
      ),
    );
    if (started) {
      screen.append(
        button(ui.restart, () => {
          actions.restart();
          dialog.close();
        }),
      );
    }
    const { scrollTop } = dialog;
    keepFocus(dialog, () => dialog.replaceChildren(screen));
    dialog.scrollTop = scrollTop;
  }

  draw();
  dialog.addEventListener('close', () => {
    dialog.remove();
    actions.closed();
  });
  document.body.append(dialog);
  dialog.showModal();
}
