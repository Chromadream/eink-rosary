import type { Position, PrayerForm, Section, Step, StepId } from './types';

export const DECADES = 5;

function buildGroup(section: Section, decade: number, ids: readonly StepId[]): Step[] {
  const seen = new Map<StepId, number>();
  return ids.map((id) => {
    const occurrence = (seen.get(id) ?? 0) + 1;
    seen.set(id, occurrence);
    return { section, decade, id, occurrence, total: ids.filter((other) => other === id).length };
  });
}

export function buildSteps(form: PrayerForm): Step[] {
  return [
    ...buildGroup('opening', 0, form.opening),
    ...Array.from({ length: DECADES }, (_, n) => buildGroup('decade', n, form.decade)).flat(),
    ...buildGroup('closing', 0, form.closing),
  ];
}

const sameGroup = (a: Position, b: Position) => a.section === b.section && a.decade === b.decade;

/** The index of a position, or -1 if this form does not have it. */
export function indexOf(steps: readonly Step[], position: Position): number {
  return steps.findIndex(
    (step) =>
      sameGroup(step, position) &&
      step.id === position.id &&
      step.occurrence === position.occurrence,
  );
}

/**
 * The matching index in another prayer form. When the other form lacks the
 * current prayer, this is the nearest earlier prayer that both forms have.
 */
export function translateIndex(from: readonly Step[], index: number, to: readonly Step[]): number {
  for (let i = index; i >= 0; i--) {
    const step = from[i];
    const match = step ? indexOf(to, step) : -1;
    if (match !== -1) return match;
  }
  return 0;
}

/** Hail Marys reached so far in the current section or decade. */
export function beadProgress(
  steps: readonly Step[],
  index: number,
): { filled: number; total: number } {
  const current = steps[index];
  if (!current) return { filled: 0, total: 0 };
  const isBead = (step: Step) => step.id === 'hailMary' && sameGroup(step, current);
  return {
    filled: steps.slice(0, index + 1).filter(isBead).length,
    total: steps.filter(isBead).length,
  };
}
