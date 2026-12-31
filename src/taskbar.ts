import { el, type Label } from './dom';
import { icon, type IconName } from './icons';
import { isLang, lang, languages, m, onLangChange, setLang } from './i18n';
import { isCalm, onModeChange, setMode } from './mode';

interface TaskbarOptions {
  items: { id: string; label: Label; icon: IconName }[];
  onSelect: (index: number) => void;
  /** Programas del menú Inicio, debajo de las secciones. */
  programs: { label: Label; icon: IconName; open: () => void; fullOnly?: boolean }[];
  onShutdown: () => void;
}

export function createTaskbar(host: HTMLElement, { items, onSelect, programs, onShutdown }: TaskbarOptions) {
  const start = el('button', { class: 'start', type: 'button', 'aria-label': () => m().start, 'aria-expanded': 'false', 'aria-controls': 'start-menu' },
    icon('pc', 24), el('span', {}, () => m().start));
  const menu = el('div', { id: 'start-menu', hidden: true });
  const toggleMenu = (open: boolean) => {
    menu.hidden = !open;
    start.setAttribute('aria-expanded', String(open));
  };
  const entry = (name: IconName, text: Label, action: () => void) => {
    const button = el('button', { type: 'button' }, icon(name, 26), text);
    button.addEventListener('click', () => {
      toggleMenu(false);
      action();
    });
    return button;
  };
  menu.append(
    ...items.map((item, i) => entry(item.icon, item.label, () => onSelect(i))),
    el('hr'),
    ...programs.map((program) => {
      const button = entry(program.icon, program.label, program.open);
      button.classList.toggle('full-only', Boolean(program.fullOnly));
      return button;
    }),
    entry('pc', () => m().shutdown, onShutdown));
  start.addEventListener('click', () => toggleMenu(Boolean(menu.hidden)));
  document.addEventListener('pointerdown', (event) => {
    if (!menu.contains(event.target as Node) && !start.contains(event.target as Node)) toggleMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || menu.hidden) return;
    toggleMenu(false);
    start.focus();
  });

  const tabs = items.map((item, i) => {
    const button = el('button', { class: 'task', type: 'button', 'aria-label': item.label, title: item.label },
      icon(item.icon, 20), el('span', {}, item.label));
    button.addEventListener('click', () => onSelect(i));
    return button;
  });

  const calm = el('button', { class: 'calm-toggle', type: 'button' });
  const paintCalm = () => {
    calm.textContent = isCalm() ? '☾' : '✺';
    calm.setAttribute('aria-pressed', String(isCalm()));
    calm.setAttribute('aria-label', m().calmMode);
    calm.title = isCalm() ? m().calmOn : m().calmOff;
  };
  calm.addEventListener('click', () => setMode(isCalm() ? 'full' : 'calm'));
  onModeChange(paintCalm);
  onLangChange(paintCalm);
  paintCalm();

  // Como la barra de idioma de XP. Las flechas eligen idioma, no cambian de sección.
  const language = el('select', { class: 'lang', 'aria-label': () => m().language, title: () => m().language, 'data-no-nav': true },
    ...Object.entries(languages).map(([code, name]) => el('option', { value: code, lang: code, 'aria-label': name }, code.toUpperCase())));
  const paintLang = () => { language.value = lang(); };
  language.addEventListener('change', () => { if (isLang(language.value)) setLang(language.value); });
  onLangChange(paintLang);
  paintLang();

  const clock = el('time');
  const paintClock = () => {
    clock.textContent = new Date().toLocaleTimeString(m().locale, { hour: '2-digit', minute: '2-digit', hour12: false });
  };
  paintClock();
  window.setInterval(paintClock, 10_000);

  host.append(menu, start, el('nav', { 'aria-label': () => m().nav }, ...tabs),
    el('div', { class: 'tray' }, language, calm, clock));

  return (index: number) => tabs.forEach((tab, i) => {
    if (i === index) tab.setAttribute('aria-current', 'true');
    else tab.removeAttribute('aria-current');
  });
}
