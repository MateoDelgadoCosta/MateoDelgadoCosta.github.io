import { el, type Label } from './dom';
import { icon, type IconName } from './icons';
import { blackletter } from './effects/blackletter';
import { createEye } from './effects/eye';
import { m } from './i18n';
import { isCalm } from './mode';

interface WindowOptions {
  title: Label;
  icon: IconName;
  body: Node[];
  status?: Label;
  className?: string;
  onClose: () => void;
}

/** Marco de ventana XP, usado por las secciones y por las ventanas emergentes. */
export function xpWindow({ title, icon: name, body, status, className = '', onClose }: WindowOptions) {
  const close = el('button', { class: 'xp-close', type: 'button', 'aria-label': () => m().close(typeof title === 'function' ? title() : title) }, '✕');
  close.addEventListener('click', onClose);
  const bar = el('div', { class: 'xp-title' }, icon(name, 18), el('span', {}, title), close);
  const content = el('div', { class: 'xp-body', 'data-scroll': true }, ...body);
  const win = el('div', { class: `xp-window ${className}` }, bar, content);
  if (status) win.append(el('div', { class: 'xp-status' }, status));
  return win;
}

interface DialogOptions extends Omit<WindowOptions, 'onClose'> {
  onClosed?: () => void;
}

export function openDialog({ onClosed, ...options }: DialogOptions) {
  const dialog = el('dialog', { class: 'xp-dialog', 'aria-label': options.title });
  const win = xpWindow({ ...options, onClose: () => dialog.close() });
  dialog.append(win);
  dialog.addEventListener('close', () => {
    dialog.remove();
    onClosed?.();
  });
  document.body.append(dialog);
  makeDraggable(win);
  dialog.showModal();
  return dialog;
}

const MAX_GHOSTS = 26;
const GHOST_EVERY_PX = 20;

/** Copia inerte de la ventana, como las que dejaba XP al colgarse. */
function leaveGhost(win: HTMLElement) {
  const ghost = win.cloneNode(true) as HTMLElement;
  ghost.classList.add('ghost');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  ghost.querySelector('[data-scroll]')?.removeAttribute('data-scroll');
  Object.assign(ghost.style, {
    left: `${win.offsetLeft}px`, top: `${win.offsetTop}px`, width: `${win.offsetWidth}px`, height: `${win.offsetHeight}px`,
  });
  // Clonar un canvas no copia su dibujo.
  const copies = ghost.querySelectorAll('canvas');
  win.querySelectorAll('canvas').forEach((canvas, i) => {
    if (canvas.width && canvas.height) copies[i]!.getContext('2d')?.drawImage(canvas, 0, 0);
  });
  win.before(ghost);
  return ghost;
}

export function makeDraggable(win: HTMLElement) {
  const bar = win.querySelector<HTMLElement>('.xp-title')!;
  let x = 0;
  let y = 0;
  const place = () => { win.style.translate = x || y ? `${x}px ${y}px` : ''; };
  window.addEventListener('resize', () => {
    x = y = 0;
    place();
  });

  bar.addEventListener('pointerdown', (down) => {
    if (down.button !== 0 || (down.target as Element).closest('button')) return;
    const box = win.getBoundingClientRect();
    const home = { left: box.left - x, top: box.top - y };
    const from = { x: down.clientX - x, y: down.clientY - y };
    const last = { x, y };
    const ghosts: HTMLElement[] = [];
    bar.setPointerCapture(down.pointerId);

    const move = (event: PointerEvent) => {
      // La barra de título siempre queda al alcance.
      const left = Math.max(90 - box.width, Math.min(window.innerWidth - 90, home.left + event.clientX - from.x));
      const top = Math.max(0, Math.min(window.innerHeight - 90, home.top + event.clientY - from.y));
      const next = { x: left - home.left, y: top - home.top };
      if (!isCalm() && Math.hypot(next.x - last.x, next.y - last.y) >= GHOST_EVERY_PX) {
        ghosts.push(leaveGhost(win));
        if (ghosts.length > MAX_GHOSTS) ghosts.shift()!.remove();
        Object.assign(last, next);
      }
      ({ x, y } = next);
      place();
    };
    const stop = () => {
      bar.removeEventListener('pointermove', move);
      bar.removeEventListener('pointerup', stop);
      bar.removeEventListener('pointercancel', stop);
      ghosts.forEach((ghost, i) => window.setTimeout(() => ghost.remove(), 700 + i * 45));
    };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', stop);
    bar.addEventListener('pointercancel', stop);
  });
}

/** El "susto": las ventanas de sección no se pueden cerrar. */
export function noEscape() {
  const stay = el('button', { class: 'xp-button', type: 'button' }, m().scare.stay);
  const dialog = openDialog({
    title: 'explorer.exe',
    icon: 'pc',
    className: 'scare',
    body: [
      createEye('scare-eye'),
      blackletter(m().scare.title),
      el('p', {}, m().scare.text),
      stay,
    ],
  });
  stay.addEventListener('click', () => dialog.close());
  stay.focus();
}
