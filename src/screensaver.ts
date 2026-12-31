import { el } from './dom';
import { isCalm, onModeChange } from './mode';

const IDLE_MS = 60_000;
const WAKE_EVENTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

/** Tuberías tras un minuto sin actividad. Solo existe en la experiencia completa. */
export function createScreensaver() {
  let enabled = false;
  let timer = 0;
  let close: (() => void) | null = null;

  function rest() {
    clearTimeout(timer);
    if (enabled && !isCalm()) timer = window.setTimeout(() => void show(), IDLE_MS);
  }

  async function show() {
    if (close) return;
    // Con una ventana abierta (el cubo, un proyecto) o en otra pestaña no molesta.
    if (!enabled || isCalm() || document.hidden || document.querySelector('dialog[open]')) return rest();
    const screen = el('div', { class: 'screensaver', 'aria-hidden': 'true' });
    let dispose: (() => void) | undefined;
    let origin: { x: number; y: number } | null = null;

    const wake = (event: Event) => {
      if (event instanceof PointerEvent && event.type === 'pointermove') {
        // El primer movimiento solo fija el origen: un roce del mouse no alcanza.
        origin ??= { x: event.clientX, y: event.clientY };
        if (Math.hypot(event.clientX - origin.x, event.clientY - origin.y) < 8) return;
      }
      // La tecla o el gesto que despierta no debe, además, cambiar de sección.
      event.stopImmediatePropagation();
      if (event.cancelable) event.preventDefault();
      close?.();
    };
    close = () => {
      WAKE_EVENTS.forEach((name) => window.removeEventListener(name, wake, true));
      dispose?.();
      screen.remove();
      close = null;
      rest();
    };
    WAKE_EVENTS.forEach((name) => window.addEventListener(name, wake, { capture: true, passive: false }));
    document.body.append(screen);
    try {
      const { createPipes } = await import('./effects/pipes');
      if (!screen.isConnected) return;
      const pipes = createPipes();
      dispose = pipes.dispose;
      screen.append(pipes.canvas);
    } catch (error) {
      console.error(error);
      close?.();
    }
  }

  WAKE_EVENTS.forEach((name) => window.addEventListener(name, rest, { passive: true }));
  onModeChange(() => {
    close?.();
    rest();
  });

  return {
    show,
    start() { enabled = true; rest(); },
    stop() { enabled = false; close?.(); clearTimeout(timer); },
  };
}
