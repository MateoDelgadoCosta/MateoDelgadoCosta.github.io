import { el, pick, svg } from './dom';
import { m, onLangChange } from './i18n';
import { isCalm, onModeChange } from './mode';

// Cara de la etiqueta según cuánto lo ignoran.
const faces = [':)', ':|', ':/', '>:(', 'X_X'];
const IGNORE_MS = 25_000;
const BUBBLE_MS = 7_000;
// En pantallas chicas el globo taparía el contenido: solo habla si lo tocan.
const small = window.matchMedia('(max-width: 720px)');

/** Disqui: un disquete con patitas que da pistas y se inquieta si no le hacen caso. */
export function createAssistant(host: HTMLElement) {
  const text = el('p', { role: 'status' });
  const dismiss = el('button', { type: 'button', 'aria-label': () => m().disk.dismiss }, '✕');
  const bubble = el('div', { class: 'disk-bubble', hidden: true }, text, dismiss);
  const drawing = svg(`
    <svg viewBox="0 0 80 104" aria-hidden="true">
      <path d="M30 70c-4 14 5 18 0 31h-9M50 70c4 14-5 18 0 31h9" fill="none" stroke="#FFF4DC" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="disk-shell" d="M6 4h60l10 10v60H6z" stroke="#14061F" stroke-width="3" stroke-linejoin="round"/>
      <path d="M22 5h36v18H22z" fill="#c9c3d1"/><path d="M45 8h8v12h-8z" fill="#14061F"/>
      <path d="M13 32h56v36H13z" fill="#FFF4DC"/><path d="M13 32h56v6H13z" fill="#FF2E93"/>
      <text x="41" y="61" text-anchor="middle" font-family="VT323, monospace" font-size="28" fill="#14061F"></text>
    </svg>`);
  const face = drawing.querySelector('text')!;
  const body = el('button', { class: 'disk-body', type: 'button', 'aria-label': () => m().disk.name }, drawing);
  const root = el('aside', { class: 'disk', hidden: true, 'aria-label': () => m().disk.region }, bubble, body);
  host.append(root);

  let running = false;
  let dismissed = false;
  let level = 0;
  let section = '';
  let hideTimer = 0;
  let ignoreTimer = 0;
  let hintTimer = 0;

  function say(message: string) {
    text.textContent = message;
    bubble.hidden = false;
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => { bubble.hidden = true; }, BUBBLE_MS);
  }

  /** Habla por iniciativa propia. */
  function volunteer(message: string) {
    if (!small.matches) say(message);
  }

  function setLevel(next: number) {
    level = next;
    root.dataset.level = String(level);
    face.textContent = faces[level]!;
  }

  function waitForAttention() {
    clearTimeout(ignoreTimer);
    ignoreTimer = window.setTimeout(() => {
      if (level < m().disk.ignored.length && !document.hidden) {
        volunteer(m().disk.ignored[level]!);
        setLevel(level + 1);
      }
      if (level < m().disk.ignored.length) waitForAttention();
    }, IGNORE_MS);
  }

  function sync() {
    const active = running && !dismissed && !isCalm();
    root.hidden = !active;
    clearTimeout(hideTimer);
    clearTimeout(ignoreTimer);
    clearTimeout(hintTimer);
    bubble.hidden = true;
    setLevel(0);
    if (!active) return;
    hintTimer = window.setTimeout(() => volunteer(m().disk.hints[section] ?? pick(m().disk.chatter)), 1500);
    waitForAttention();
  }

  body.addEventListener('click', () => {
    say(level > 1 ? m().disk.back : pick(m().disk.chatter.filter((line) => line !== text.textContent)));
    setLevel(0);
    waitForAttention();
  });
  dismiss.addEventListener('click', () => {
    dismissed = true;
    sync();
  });
  onModeChange(sync);
  onLangChange(() => { bubble.hidden = true; });

  return {
    start() { running = true; sync(); },
    stop() { running = false; sync(); },
    summon() { dismissed = false; sync(); },
    visit(id: string) {
      section = id;
      if (root.hidden) return;
      clearTimeout(hintTimer);
      hintTimer = window.setTimeout(() => volunteer(m().disk.hints[id] ?? pick(m().disk.chatter)), 1500);
    },
  };
}
