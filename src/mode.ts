export type Mode = 'full' | 'calm';

const listeners = new Set<(mode: Mode) => void>();
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

// El modo tranquilo es el predeterminado; la experiencia completa siempre se elige.
let current: Mode = 'calm';
document.documentElement.dataset.mode = current;

export const systemPrefersCalm = () => reduced.matches;
export const isCalm = () => current === 'calm';

export function setMode(mode: Mode) {
  if (mode === current) return;
  current = mode;
  document.documentElement.dataset.mode = mode;
  listeners.forEach((listener) => listener(mode));
}

export function onModeChange(listener: (mode: Mode) => void) {
  listeners.add(listener);
}

reduced.addEventListener('change', () => {
  if (reduced.matches) setMode('calm');
});
