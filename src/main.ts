import '@fontsource/unifrakturcook';
import '@fontsource/bowlby-one';
import '@fontsource/permanent-marker';
import '@fontsource/vt323';
import './styles/base.css';
import './styles/windows.css';
import './styles/sections.css';
import './styles/effects.css';
import './styles/calm.css';
import { createAssistant } from './assistant';
import { createCarousel } from './carousel';
import { profile } from './data/profile';
import { projects } from './data/projects';
import { el } from './dom';
import { createFlyers } from './flyers';
import { m } from './i18n';
import { createScreensaver } from './screensaver';
import { createSections, openProject } from './sections';
import { createTaskbar } from './taskbar';
import { openTerminal } from './terminal';
import { drawWallpaper } from './wallpaper';
import { showWarning } from './warning';
import { openDialog } from './windows';

const byId = (id: string) => document.getElementById(id)!;
const desktop = byId('desktop');
const track = byId('track');
const wallpaper = byId('wallpaper');

document.title = `${profile.fullName} · Portfolio`;
drawWallpaper(wallpaper);

/** Three.js se descarga recién al abrir el cubo. */
async function openCube() {
  const holder = el('div', { class: 'cube-holder' }, el('p', { role: 'status' }, m().cube.loading));
  let dispose: (() => void) | undefined;
  let closed = false;
  openDialog({
    title: 'cubo.exe', icon: 'cube', className: 'cube-window', body: [holder],
    onClosed: () => {
      closed = true;
      dispose?.();
    },
  });
  try {
    const { createCube } = await import('./effects/cube');
    if (closed) return;
    const cube = createCube();
    dispose = cube.dispose;
    holder.replaceChildren(cube.element);
  } catch (error) {
    console.error(error);
    holder.replaceChildren(el('p', { role: 'alert' }, m().cube.error));
  }
}

const screensaver = createScreensaver();
const terminal = () => openTerminal({
  sections,
  goTo: (index) => carousel.go(index),
  openProject: (index) => openProject(projects[index]!),
  openCube,
  showPipes: () => void screensaver.show(),
});

const sections = createSections({ openCube, openTerminal: terminal });
track.append(...sections.map((section) => section.element));

const assistant = createAssistant(desktop);
const flyers = createFlyers(byId('flyers'));
const carousel = createCarousel(track, sections, (index) => {
  markActive(index);
  assistant.visit(sections[index]!.id);
  wallpaper.style.setProperty('--index', String(index));
});
const markActive = createTaskbar(byId('taskbar'), {
  items: sections,
  onSelect: (index) => carousel.go(index),
  programs: [
    { label: 'cubo.exe', icon: 'cube', open: openCube },
    { label: 'cmd.exe', icon: 'terminal', open: terminal },
    { label: () => m().callDisk, icon: 'floppy', open: () => assistant.summon(), fullOnly: true },
  ],
  onShutdown: () => {
    carousel.pause();
    flyers.stop();
    assistant.stop();
    screensaver.stop();
    void begin();
  },
});

async function begin() {
  desktop.inert = true;
  await showWarning();
  desktop.inert = false;
  carousel.start();
  flyers.start();
  assistant.start();
  screensaver.start();
}

void begin();
