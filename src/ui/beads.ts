import './beads.css';

/** Draws one dot per Hail Mary. Decorative: the count is also shown as text. */
export function drawBeads(node: HTMLElement, { filled, total }: { filled: number; total: number }) {
  node.hidden = total === 0;
  node.replaceChildren(
    ...Array.from({ length: total }, (_, i) => {
      const bead = document.createElement('i');
      if (i < filled) bead.className = 'filled';
      return bead;
    }),
  );
}
