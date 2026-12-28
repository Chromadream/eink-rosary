import type { PrayerActions } from './prayer';

const NEXT = ['ArrowRight', 'PageDown', ' '];
const BACK = ['ArrowLeft', 'PageUp'];

/** Keyboard control. E-reader page buttons usually arrive as these keys too. */
export function listenForKeys(actions: PrayerActions) {
  addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (document.querySelector('dialog[open]')) return;
    // Space already activates a focused button.
    if (event.key === ' ' && event.target instanceof HTMLButtonElement) return;
    const action = NEXT.includes(event.key)
      ? actions.next
      : BACK.includes(event.key)
        ? actions.back
        : null;
    if (!action) return;
    event.preventDefault();
    action();
  });
}
