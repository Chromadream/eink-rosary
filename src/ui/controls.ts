import './controls.css';

export function button(label: string, onClick: () => void) {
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

export function choices(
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

export function toggles(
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

/** Redraws `root`, then returns focus to the same group of options. */
export function keepFocus(root: HTMLElement, redraw: () => void) {
  const focused = document.activeElement;
  const name = focused instanceof HTMLInputElement && root.contains(focused) ? focused.name : null;
  redraw();
  if (!name) return;
  root
    .querySelector<HTMLInputElement>(`input[name="${name}"]:is(:checked, [type="checkbox"])`)
    ?.focus({ preventScroll: true });
}
