import type { Section } from './carousel';
import { profile } from './data/profile';
import { projects, type Project } from './data/projects';
import { technologies } from './data/technologies';
import { el, setText, svg, type Label } from './dom';
import { createD20 } from './effects/d20';
import { loader } from './effects/loaders';
import { stickyNote } from './effects/note';
import { createPyramid } from './effects/pyramid';
import { super3d } from './effects/super3d';
import { icon, type IconName } from './icons';
import { m, tr } from './i18n';
import { revealMail } from './mail';
import { isCalm, onModeChange } from './mode';
import { makeDraggable, noEscape, openDialog, xpWindow } from './windows';

export type DesktopSection = Section & { icon: IconName };

function section(id: string, heading: HTMLElement, ...content: Node[]) {
  heading.id = `${id}-title`;
  return el('section', { id: `s-${id}`, class: 'section', 'aria-labelledby': heading.id }, heading, ...content);
}

interface Programs {
  openCube: () => void;
  openTerminal: () => void;
}

function shortcut(name: IconName, label: string, open: () => void) {
  const button = el('button', { class: 'desktop-icon', type: 'button' }, icon(name, 52), el('span', {}, label));
  button.addEventListener('click', open);
  return button;
}

function intro({ openCube, openTerminal }: Programs): DesktopSection {
  const row = (name: Label, value: Label) => [el('dt', {}, name), el('dd', {}, value)];
  const element = section('about', super3d(profile.name, 'h1'),
    el('div', { class: 'with-side' },
      xpWindow({
        title: () => m().about.window, icon: 'pc', onClose: noEscape, status: () => m().about.status,
        body: [el('div', { class: 'about' },
          icon('pc', 96),
          el('div', {},
            el('p', { class: 'lead' }, () => m().about.hello(profile.fullName)),
            el('dl', {},
              ...row(() => m().about.age, () => m().about.years(profile.age)),
              ...row(() => m().about.degree, () => tr(profile.career)),
              ...row(() => m().about.state, () => tr(profile.status)))))],
      }), el('div', { class: 'desktop-icons' }, shortcut('cube', 'cubo.exe', openCube), shortcut('terminal', 'cmd.exe', openTerminal))));
  return { id: 'about', label: () => m().sections.about, icon: 'pc', element };
}

function tech(): DesktopSection {
  const cards = technologies.map((category, i) => {
    const swatch = el('i', { class: 'swatch' });
    swatch.style.background = category.color;
    const card = el('li', {}, el('h3', {}, swatch, () => tr(category.name)), el('p', {}, category.items.join(' · ')));
    card.addEventListener('pointerenter', () => pyramid.highlight(i));
    card.addEventListener('pointerleave', () => pyramid.highlight(-1));
    return card;
  });
  const pyramid = createPyramid(technologies.map((t) => t.color), (i) => cards[i]?.classList.add('landed'));
  const build = () => {
    cards.forEach((card) => card.classList.remove('landed'));
    pyramid.build();
  };
  const again = el('button', { class: 'xp-button', type: 'button' }, () => m().tech.rebuild);
  again.addEventListener('click', build);
  let visible = false;
  onModeChange(() => { if (visible) build(); });

  const element = section('technologies', super3d(() => m().sections.technologies, 'h2', 'red'),
    xpWindow({
      title: () => m().tech.window, icon: 'pyramid', className: 'wide', onClose: noEscape,
      status: () => m().tech.count(technologies.length),
      body: [el('div', { class: 'tech' },
        el('div', { class: 'tech-pyramid' }, pyramid.canvas, again),
        // La lista va de la punta a la base, igual que la pirámide.
        el('ul', { class: 'tech-list' }, ...[...cards].reverse()))],
    }));
  return {
    id: 'technologies', label: () => m().sections.technologies, icon: 'pyramid', element,
    onEnter() { visible = true; build(); },
    onLeave() { visible = false; pyramid.stop(); },
  };
}

export function openProject(project: Project) {
  const videos = (project.videos ?? []).map((href, i) => [m().projects.video(i + 1), href] as const);
  const links = ([[m().projects.web, project.web], [m().projects.repo, project.repo], ...videos] as const).flatMap(([text, href]) =>
    href ? [el('a', { class: 'xp-button', href, target: '_blank', rel: 'noopener noreferrer' }, text)] : []);
  openDialog({
    title: project.name, icon: 'folder', status: project.slowStart ? m().projects.slow : undefined,
    body: [el('h2', {}, project.name), el('p', {}, tr(project.description)),
      el('ul', { class: 'tags' }, ...project.tech.map((t) => el('li', {}, t))),
      ...(links.length ? [el('div', { class: 'dialog-actions' }, ...links)] : [])],
  });
}

function work(): DesktopSection {
  const folders = projects.map((project) => {
    const button = el('button', { class: 'folder', type: 'button' },
      icon('folder', 60), el('strong', {}, project.name), el('span', {}, () => tr(project.summary)));
    button.addEventListener('click', () => openProject(project));
    return button;
  });
  let timer = 0;
  const die = createD20((value) => {
    const chosen = (value - 1) % projects.length;
    folders.forEach((folder, i) => folder.classList.toggle('chosen', i === chosen));
    timer = window.setTimeout(() => openProject(projects[chosen]!), 700);
  });
  let visible = false;
  onModeChange(() => {
    if (!visible) return;
    die.stop();
    die.start();
  });
  const element = section('projects', super3d(() => m().sections.projects, 'h2'),
    xpWindow({
      title: () => m().projects.window, icon: 'folder', className: 'wide', onClose: noEscape,
      status: () => m().projects.count(projects.length),
      body: [el('div', { class: 'work' },
        el('div', { class: 'work-die' }, die.button, el('p', {}, () => m().projects.die)),
        el('div', { class: 'folders' }, ...folders))],
    }));
  return {
    id: 'projects', label: () => m().sections.projects, icon: 'folder', element,
    onEnter() { visible = true; die.start(); },
    onLeave() { visible = false; clearTimeout(timer); die.stop(); },
  };
}

function education(): DesktopSection {
  const fill = el('i');
  const percent = el('strong', {}, '0%');
  let frame = 0;
  const paint = (value: number) => {
    fill.style.width = `${value}%`;
    percent.textContent = `${Math.floor(value)}%`;
  };
  const step = (state: 'done' | 'busy', text: Label) => el('li', { class: state }, text);
  const element = section('education', super3d(() => m().sections.education, 'h2', 'red'),
    xpWindow({
      title: () => m().education.window, icon: 'cap', onClose: noEscape, status: () => m().education.status,
      body: [el('div', { class: 'install' },
        el('p', { class: 'lead' }, () => m().education.installing(tr(profile.career))),
        el('div', { class: 'install-bar' }, fill),
        el('p', { class: 'install-count' }, percent, () => m().education.left),
        el('ul', { class: 'steps' }, step('done', () => m().education.done), step('busy', () => m().education.busy)),
        el('div', { class: 'install-loaders' }, loader('arc'), loader('clock'), loader('dots')))],
    }));
  return {
    id: 'education', label: () => m().sections.education, icon: 'cap', element,
    onEnter() {
      cancelAnimationFrame(frame);
      if (isCalm()) return paint(99);
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, now - start) / 2600);
        paint(99 * (1 - (1 - t) ** 3));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    },
    onLeave() { cancelAnimationFrame(frame); },
  };
}

/** El mail aparece solo tras el clic de una persona; un clic simulado por un script no cuenta. */
function mailRow(dot: () => SVGSVGElement) {
  const show = el('button', { class: 'xp-button', type: 'button' }, () => m().contact.show);
  const item = el('li', { class: 'mail-row' }, dot(), el('span', {}, () => m().contact.mail), show);
  show.addEventListener('click', (event) => {
    if (!event.isTrusted) return;
    const mail = revealMail();
    const link = el('a', { href: `mailto:${mail}` }, dot(), el('em', {}, mail));
    const copy = el('button', { class: 'xp-button', type: 'button' }, () => m().contact.copy);
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(mail);
      } catch {
        return; // Sin permiso para copiar, la dirección igual queda a la vista.
      }
      setText(copy, () => m().contact.copied);
      window.setTimeout(() => setText(copy, () => m().contact.copy), 2000);
    });
    item.replaceChildren(link, copy);
    link.focus();
  });
  return item;
}

function contact(): DesktopSection {
  const { github, linkedin, cv } = profile.links;
  const dot = () => svg('<svg class="presence" viewBox="0 0 10 10" width="12" height="12" aria-hidden="true"><circle cx="5" cy="5" r="4.5"/></svg>');
  const row = (name: Label, text: Label, href: string) => {
    if (!href) return el('li', { class: 'pending' }, dot(), el('span', {}, name), el('em', {}, () => m().contact.soon));
    return el('li', {}, el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, dot(), el('span', {}, name), el('em', {}, text)));
  };
  const note = stickyNote(() => m().note.title, [() => m().note.projects, () => m().note.write(profile.name), () => m().note.eye]);
  note.querySelector('li:last-child')!.classList.add('full-only');
  const element = section('contact', super3d(() => m().sections.contact, 'h2'),
    el('div', { class: 'with-side' },
      xpWindow({
        title: () => m().contact.window, icon: 'chat', onClose: noEscape, status: () => m().contact.status,
        body: [
          el('div', { class: 'buddy' }, icon('chat', 52),
            el('div', {}, el('strong', {}, profile.fullName), el('span', {}, () => m().contact.available))),
          el('ul', { class: 'contacts' },
            mailRow(dot), row('GitHub', () => m().contact.profile, github),
            row('LinkedIn', () => m().contact.profile, linkedin), row(() => m().contact.cv, () => m().contact.pdf, cv))],
      }),
      note));
  return { id: 'contact', label: () => m().sections.contact, icon: 'chat', element };
}

/** Una función por sección, para armarlas de a una sin trabar la página. */
export const sectionBuilders = (programs: Programs): (() => DesktopSection)[] =>
  [() => intro(programs), tech, work, education, contact].map((build) => () => {
    const section = build();
    makeDraggable(section.element.querySelector<HTMLElement>('.xp-window')!);
    return section;
  });
