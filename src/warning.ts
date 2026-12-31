import { el } from './dom';
import { blackletter } from './effects/blackletter';
import { createEye } from './effects/eye';
import { loader } from './effects/loaders';
import { lang, languages, m, onLangChange, setLang, type Lang } from './i18n';
import { setMode, systemPrefersCalm } from './mode';

const BOOT_MS = 3200;

/** Advertencia inicial y arranque. Se resuelve cuando la persona ya puede ver el escritorio. */
export function showWarning(): Promise<void> {
  return new Promise((resolve) => {
    const calm = el('button', { class: 'xp-button primary', type: 'button' }, () => m().warning.enterCalm);
    const full = el('button', { class: 'xp-button', type: 'button' }, () => m().warning.enterFull);
    const screen = el('div', { class: 'warning', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'warning-title', 'aria-describedby': 'warning-text' });
    const title = blackletter(() => m().warning.title, 'h1');
    title.id = 'warning-title';
    screen.append(
      languageSwitch(),
      title,
      el('div', { class: 'xp-window warning-window' },
        el('div', { class: 'xp-title' }, el('span', {}, 'portfolio.exe')),
        el('div', { class: 'xp-body', 'data-scroll': true },
          el('div', { class: 'warning-row' },
            createEye('warning-eye'),
            el('div', { id: 'warning-text' },
              el('p', {}, el('strong', {}, () => m().warning.lead)),
              el('p', {}, () => m().warning.calm),
              el('p', {}, () => m().warning.full),
              ...(systemPrefersCalm() ? [el('p', { class: 'warning-hint' }, () => m().warning.hint)] : []))),
          el('div', { class: 'warning-actions' }, calm, full))));
    document.body.append(screen);
    calm.focus();

    const finish = () => {
      screen.remove();
      resolve();
    };
    calm.addEventListener('click', () => {
      setMode('calm');
      finish();
    });
    full.addEventListener('click', () => {
      setMode('full');
      boot(screen, finish);
    });
  });
}

function boot(screen: HTMLElement, done: () => void) {
  screen.classList.add('boot');
  screen.replaceChildren(
    blackletter(() => m().warning.waking),
    el('div', { class: 'boot-loaders' }, loader('rings'), loader('radar'), loader('pie'), loader('clock'), loader('bars')),
    el('div', { class: 'boot-bar', role: 'progressbar', 'aria-label': () => m().warning.loading }, el('i')));
  window.setTimeout(done, BOOT_MS);
}

function languageSwitch() {
  const buttons = (Object.entries(languages) as [Lang, string][]).map(([code, name]) => {
    const button = el('button', { type: 'button', lang: code }, name);
    button.addEventListener('click', () => setLang(code));
    return { code, button };
  });
  const paint = () => buttons.forEach(({ code, button }) => button.setAttribute('aria-pressed', String(code === lang())));
  onLangChange(paint);
  paint();
  return el('div', { class: 'warning-langs', role: 'group', 'aria-label': () => m().language }, ...buttons.map((b) => b.button));
}
