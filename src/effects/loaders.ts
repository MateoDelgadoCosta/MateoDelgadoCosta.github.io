// Inspirado en el pen de la colección de loaders de las referencias.
import { el } from '../dom';

const kinds = ['rings', 'arc', 'pie', 'radar', 'clock', 'dots', 'bars'] as const;
export type LoaderKind = (typeof kinds)[number];
export const loaderKinds: readonly LoaderKind[] = kinds;

export function loader(kind: LoaderKind) {
  const parts = kind === 'dots' ? 3 : kind === 'bars' ? 6 : kind === 'rings' || kind === 'clock' ? 2 : 0;
  return el('span', { class: `loader loader-${kind}`, 'aria-hidden': 'true' },
    ...Array.from({ length: parts }, () => el('i')));
}
