import type { MysterySet } from '../core/mysteries';
import { beadProgress, DECADES } from '../core/sequence';
import type { Step } from '../core/types';
import type { LocalePack } from '../locales/types';
import type { drawBeads } from './beads';

export interface PrayerView {
  pack: LocalePack;
  mysterySet: MysterySet;
  steps: readonly Step[];
  index: number;
  showText: { prayerText: boolean; hailMaryText: boolean };
  /** Absent when the theme has no bead indicator. */
  drawBeads?: typeof drawBeads | undefined;
}

export interface PrayerActions {
  next: () => void;
  back: () => void;
}

export interface ScreenActions extends PrayerActions {
  settings: () => void;
}

/** What to show for a step, as plain strings. */
export function describeStep({ pack, mysterySet, steps, index, showText }: PrayerView) {
  const step = steps[index]!;
  const { ui } = pack;
  const mystery = pack.mysteries[mysterySet].titles[step.decade]!;

  if (step.id === 'mystery') {
    return { context: `${ui.mystery} ${step.decade + 1} / ${DECADES}`, title: mystery };
  }

  const prayer = pack.prayers[step.id];
  let greeting: string | undefined;
  let context = ui[step.section === 'closing' ? 'closing' : 'opening'];
  if (step.section === 'decade') context = `${step.decade + 1}. ${mystery}`;
  else if (step.section === 'opening' && step.id === 'hailMary') {
    context = pack.intentions?.[step.occurrence - 1] ?? context;
    greeting = pack.greetings?.[step.occurrence - 1];
  }
  const visible = step.id === 'hailMary' ? showText.hailMaryText : showText.prayerText;
  const text = prayer?.text ?? '';
  return {
    context,
    title: prayer?.name ?? '',
    count: step.id === 'hailMary' ? `${step.occurrence} / ${step.total}` : '',
    text: visible ? (greeting ? `${greeting}\n${text}` : text) : '',
  };
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string) {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}

export function createPrayerScreen(root: HTMLElement, actions: ScreenActions) {
  const set = element('p', 'set');
  const context = element('p', 'context');
  const title = element('h1', 'title');
  const count = element('p', 'count');
  const beads = element('div', 'beads');
  beads.setAttribute('aria-hidden', 'true');
  const text = element('p', 'text');
  const back = element('button', 'back');
  const next = element('button', 'next');

  const settings = element('button', 'open-settings');

  const header = document.createElement('header');
  header.append(set, settings);
  const prayer = element('main', 'prayer');
  prayer.setAttribute('aria-live', 'polite');
  prayer.append(context, title, count, beads, text);
  const footer = document.createElement('footer');
  footer.append(back, next);
  const screen = element('div', 'screen');
  screen.append(header, prayer, footer);

  back.addEventListener('click', actions.back);
  next.addEventListener('click', actions.next);
  settings.addEventListener('click', actions.settings);
  // The whole prayer area is a shortcut for the Next button.
  prayer.addEventListener('click', () => {
    if (getSelection()?.isCollapsed ?? true) actions.next();
  });

  const hasMore = () => prayer.scrollTop + prayer.clientHeight < prayer.scrollHeight - 1;
  /** Marks the footer while part of the prayer is still below it. */
  const showMore = () => footer.classList.toggle('more', hasMore());
  prayer.addEventListener('scroll', showMore, { passive: true });
  addEventListener('resize', showMore);

  const setText = (node: HTMLElement, value = '') => {
    node.textContent = value;
    node.hidden = value === '';
  };

  return {
    /** Scrolls a long prayer by a page. False if there is nothing left to show. */
    turnPage(direction: 1 | -1): boolean {
      if (direction === 1 ? !hasMore() : prayer.scrollTop <= 0) return false;
      // Keep a little of the previous page in view.
      prayer.scrollBy(0, direction * prayer.clientHeight * 0.85);
      return true;
    },
    render(view: PrayerView) {
      const { pack, mysterySet, steps, index } = view;
      const shown = describeStep(view);
      setText(set, pack.mysteries[mysterySet].name);
      setText(context, shown.context);
      setText(title, shown.title);
      setText(count, shown.count);
      setText(text, shown.text);
      if (view.drawBeads) view.drawBeads(beads, beadProgress(steps, index));
      else beads.hidden = true;
      settings.textContent = pack.ui.settings;
      back.textContent = pack.ui.back;
      back.disabled = index === 0;
      next.textContent = index === steps.length - 1 ? pack.ui.finish : pack.ui.next;
      prayer.scrollTop = 0;
      // Attached on first render, so an empty screen is never drawn.
      if (!screen.isConnected) root.replaceChildren(screen);
      showMore();
    },
  };
}
