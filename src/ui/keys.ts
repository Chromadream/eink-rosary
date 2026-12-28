import type { PrayerActions } from './prayer';

interface KeyActions extends PrayerActions {
  /** False while no prayer is shown, so the keys keep their normal use. */
  enabled: () => boolean;
  turnPage: (direction: 1 | -1) => boolean;
}

/** Keyboard control. E-reader page buttons usually arrive as these keys too. */
export function listenForKeys({ enabled, next, back, turnPage }: KeyActions) {
  // Page keys show the rest of a long prayer before leaving it.
  const actions: Record<string, () => void> = {
    ArrowRight: next,
    ArrowLeft: back,
    PageDown: () => turnPage(1) || next(),
    ' ': () => turnPage(1) || next(),
    PageUp: () => turnPage(-1) || back(),
  };
  addEventListener('keydown', (event) => {
    if (!enabled()) return;
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (document.querySelector('dialog[open]')) return;
    // Space already activates a focused button.
    if (event.key === ' ' && event.target instanceof HTMLButtonElement) return;
    const action = Object.hasOwn(actions, event.key) ? actions[event.key] : undefined;
    if (!action) return;
    event.preventDefault();
    action();
  });
}
