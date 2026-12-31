// Inspirado en el pen del ojo que sigue al mouse de las referencias.
import { el } from '../dom';
import { isCalm, onModeChange } from '../mode';

const eyes = new Set<HTMLElement>();
let pointer: { x: number; y: number } | null = null;
let queued = false;

function look() {
  queued = false;
  const target = isCalm() ? null : pointer;
  // Primero se leen todas las posiciones y después se escribe, para no forzar varios layouts.
  const moves: [HTMLElement, number, number][] = [];
  for (const eye of eyes) {
    if (!eye.isConnected) {
      eyes.delete(eye);
      continue;
    }
    const box = eye.getBoundingClientRect();
    if (!target || !box.width) {
      moves.push([eye, 0, 0]);
      continue;
    }
    const dx = target.x - (box.left + box.width / 2);
    const dy = target.y - (box.top + box.height / 2);
    const distance = Math.hypot(dx, dy) || 1;
    const reach = Math.min(1, distance / (box.width * 1.5));
    moves.push([eye, (dx / distance) * reach, (dy / distance) * reach]);
  }
  for (const [eye, x, y] of moves) {
    eye.style.setProperty('--look-x', x.toFixed(3));
    eye.style.setProperty('--look-y', y.toFixed(3));
  }
}

function queueLook() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(look);
}

function follow(event: PointerEvent) {
  pointer = { x: event.clientX, y: event.clientY };
  queueLook();
}
window.addEventListener('pointermove', follow, { passive: true });
window.addEventListener('pointerdown', follow, { passive: true });
onModeChange(queueLook);

export function createEye(className = '') {
  const eye = el('span', { class: `eye ${className}`, 'aria-hidden': 'true' },
    el('span', { class: 'eye-ball' }, el('span', { class: 'eye-iris' })));
  // Desfase propio para que no parpadeen todos a la vez.
  eye.style.setProperty('--blink-delay', `${(-Math.random() * 7).toFixed(2)}s`);
  // Se registra al entrar en pantalla: antes no está conectado al documento.
  requestAnimationFrame(() => {
    eyes.add(eye);
    queueLook();
  });
  return eye;
}
