import './settings.css';
import { MYSTERY_SETS, type MysterySet } from '../core/mysteries';
import type { Settings } from '../core/store';
import { LOCALES } from '../locales';
import type { LocalePack } from '../locales/types';
import { AUTO, THEMES } from '../themes';

export interface SettingsModel {
  pack: LocalePack;
  localeId: string;
  settings: Settings;
  mysterySet: MysterySet;
}

export interface SettingsActions {
  change: (patch: Partial<Settings>) => Promise<void>;
  chooseMysteries: (set: MysterySet) => void;
  restart: () => void;
}

function button(label: string, onClick: () => void) {
  const node = document.createElement('button');
  node.type = 'button';
  node.textContent = label;
  node.addEventListener('click', onClick);
  return node;
}

function option(type: 'radio' | 'checkbox', name: string, label: string, checked: boolean) {
  const input = document.createElement('input');
  input.type = type;
  input.name = name;
  input.checked = checked;
  const node = document.createElement('label');
  node.append(input, label);
  return { node, input };
}

function choices(
  name: string,
  legendText: string,
  options: readonly (readonly [value: string, label: string])[],
  selected: string,
  onSelect: (value: string) => void,
) {
  const legend = document.createElement('legend');
  legend.textContent = legendText;
  const group = document.createElement('fieldset');
  group.append(legend);
  for (const [value, label] of options) {
    const { node, input } = option('radio', name, label, value === selected);
    input.value = value;
    input.addEventListener('change', () => onSelect(value));
    group.append(node);
  }
  return group;
}

function toggles(
  legendText: string,
  options: readonly (readonly [name: string, label: string, on: boolean])[],
  onToggle: (name: string, on: boolean) => void,
) {
  const legend = document.createElement('legend');
  legend.textContent = legendText;
  const group = document.createElement('fieldset');
  group.append(legend);
  for (const [name, label, on] of options) {
    const { node, input } = option('checkbox', name, label, on);
    input.addEventListener('change', () => onToggle(name, input.checked));
    group.append(node);
  }
  return group;
}

export function openSettings(getModel: () => SettingsModel, actions: SettingsActions) {
  if (document.querySelector('dialog[open]')) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'settings';

  /** Applies a change, then redraws: labels and fallbacks may have changed. */
  const change = async (patch: Partial<Settings>) => {
    await actions.change(patch);
    draw();
  };

  function draw() {
    const { pack, localeId, settings, mysterySet } = getModel();
    const { ui } = pack;
    const focused = document.activeElement;
    const focusedName = focused instanceof HTMLInputElement ? focused.name : null;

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
        'locale',
        ui.language,
        Object.entries(LOCALES).map(([id, { label }]) => [id, label] as const),
        localeId,
        (locale) => void change({ locale }),
      ),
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
      choices(
        'mysteries',
        ui.mysteries,
        MYSTERY_SETS.map((set) => [set, pack.mysteries[set].name] as const),
        mysterySet,
        (set) => actions.chooseMysteries(set as MysterySet),
      ),
      button(ui.restart, () => {
        actions.restart();
        dialog.close();
      }),
    );
    const { scrollTop } = dialog;
    dialog.replaceChildren(screen);
    dialog.scrollTop = scrollTop;
    if (focusedName) {
      dialog
        .querySelector<HTMLInputElement>(
          `input[name="${focusedName}"]:is(:checked, [type="checkbox"])`,
        )
        ?.focus({ preventScroll: true });
    }
  }

  draw();
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}
