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
import { projects } from './data/projects';
import { el } from './dom';
import { createFlyers } from './flyers';
import { m } from './i18n';
import { createScreensaver } from './screensaver';
import { openProject, sectionBuilders, type DesktopSection } from './sections';
import { createTaskbar } from './taskbar';
import { openTerminal } from './terminal';
import { drawWallpaper } from './wallpaper';
import { showWarning } from './warning';
import { openDialog } from './windows';

const byId = (id: string) => document.getElementById(id)!;
const desktop = byId('desktop');
const track = byId('track');
const wallpaper = byId('wallpaper');

byId('static').remove();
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

// La advertencia sale primero; el escritorio se arma detrás, de a una sección, para no trabar la página.
const accepted = showWarning();

const screensaver = createScreensaver();
const terminal = () => openTerminal({
  sections,
  goTo: (index) => carousel.go(index),
  openProject: (index) => openProject(projects[index]!),
  openCube,
  showPipes: () => void screensaver.show(),
});

const pause = () => new Promise((resolve) => setTimeout(resolve));
const sections: DesktopSection[] = [];
for (const build of sectionBuilders({ openCube, openTerminal: terminal })) {
  await pause();
  const section = build();
  sections.push(section);
  track.append(section.element);
}
await pause();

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
    desktop.inert = true;
    void showWarning().then(start);
  },
});

function start() {
  desktop.inert = false;
  carousel.start();
  flyers.start();
  assistant.start();
  screensaver.start();
}

await accepted;
start();
