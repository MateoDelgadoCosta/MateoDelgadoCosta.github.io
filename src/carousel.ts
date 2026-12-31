import { isCalm } from './mode';

export interface Section {
  id: string;
  label: () => string;
  element: HTMLElement;
  onEnter?: () => void;
  onLeave?: () => void;
}

const MOVE_MS = 750;
/** Pausa entre eventos de rueda que separa un gesto del siguiente (el trackpad sigue con inercia). */
const GESTURE_GAP_MS = 160;
const SWIPE_PX = 50;

/** Carrusel vertical: cada gesto avanza exactamente una sección. */
export function createCarousel(track: HTMLElement, sections: Section[], onChange: (index: number) => void) {
  let index = -1;
  let enabled = false;
  let lockedUntil = 0;

  function go(target: number, instant = false) {
    const next = Math.max(0, Math.min(sections.length - 1, target));
    if (next === index) return;
    const previous = sections[index];
    index = next;
    track.classList.toggle('instant', instant);
    track.style.setProperty('--index', String(index));
    sections.forEach((section, i) => {
      section.element.inert = i !== index;
      section.element.classList.toggle('active', i === index);
    });
    sections[index]!.element.querySelector('[data-scroll]')?.scrollTo(0, 0);
    lockedUntil = performance.now() + (isCalm() || instant ? 200 : MOVE_MS);
    history.replaceState(null, '', `#${sections[index]!.id}`);
    previous?.onLeave?.();
    sections[index]!.onEnter?.();
    onChange(index);
  }

  /** Contenedor con scroll propio que todavía puede moverse en esa dirección. */
  function scrollerFor(target: EventTarget | null, direction: number) {
    const box = target instanceof Element ? target.closest<HTMLElement>('[data-scroll]') : null;
    if (!box || box.scrollHeight <= box.clientHeight + 1) return null;
    const room = direction > 0 ? box.scrollHeight - box.clientHeight - box.scrollTop : box.scrollTop;
    return room > 1 ? box : null;
  }

  const blocked = (target: EventTarget | null) =>
    !enabled || document.querySelector('dialog[open], .screensaver') !== null ||
    (target instanceof Element && target.closest('[data-no-nav]') !== null);

  let lastWheel = 0;
  let gestureUsed = false;
  window.addEventListener('wheel', (event) => {
    if (event.ctrlKey) return;
    const now = performance.now();
    if (now - lastWheel > GESTURE_GAP_MS) gestureUsed = false;
    lastWheel = now;
    if (blocked(event.target) || Math.abs(event.deltaY) < 4) return;
    const direction = Math.sign(event.deltaY);
    if (!gestureUsed && scrollerFor(event.target, direction)) return;
    if (gestureUsed || now < lockedUntil) return;
    gestureUsed = true;
    go(index + direction);
  }, { passive: true });

  let touch: { x: number; y: number; target: EventTarget | null; up: boolean; down: boolean } | null = null;
  window.addEventListener('touchstart', (event) => {
    const point = event.touches[0]!;
    const onTitle = event.target instanceof Element && event.target.closest('.xp-title') !== null;
    touch = event.touches.length > 1 || onTitle || blocked(event.target) ? null : {
      x: point.clientX,
      y: point.clientY,
      target: event.target,
      down: !scrollerFor(event.target, 1),
      up: !scrollerFor(event.target, -1),
    };
  }, { passive: true });
  window.addEventListener('touchend', (event) => {
    if (!touch) return;
    const point = event.changedTouches[0]!;
    const dx = point.clientX - touch.x;
    const dy = point.clientY - touch.y;
    const allowed = dy < 0 ? touch.down : touch.up;
    touch = null;
    if (!allowed || Math.abs(dy) < SWIPE_PX || Math.abs(dy) < Math.abs(dx) || performance.now() < lockedUntil) return;
    go(index + (dy < 0 ? 1 : -1));
  }, { passive: true });
  window.addEventListener('touchcancel', () => { touch = null; });

  window.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || blocked(event.target)) return;
    const target = event.target as Element;
    if (event.key === ' ' && target.closest('button, a')) return;
    const steps: Record<string, number> = {
      ArrowDown: 1, PageDown: 1, ' ': event.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1,
      Home: -Infinity, End: Infinity,
    };
    const step = steps[event.key];
    if (step === undefined) return;
    event.preventDefault();
    if (Number.isFinite(step)) {
      const box = sections[index]!.element.querySelector('.xp-window [data-scroll]');
      const scroller = scrollerFor(box, step);
      if (scroller) {
        scroller.scrollBy({ top: step * scroller.clientHeight * 0.6, behavior: isCalm() ? 'auto' : 'smooth' });
        return;
      }
    }
    if (event.repeat || performance.now() < lockedUntil) return;
    go(step === -Infinity ? 0 : step === Infinity ? sections.length - 1 : index + step);
  });

  return {
    go,
    start() {
      enabled = true;
      if (index >= 0) {
        sections[index]!.onEnter?.();
        return;
      }
      const fromHash = sections.findIndex((section) => `#${section.id}` === location.hash);
      go(Math.max(0, fromHash), true);
    },
    pause() {
      enabled = false;
      sections[index]?.onLeave?.();
    },
  };
}
