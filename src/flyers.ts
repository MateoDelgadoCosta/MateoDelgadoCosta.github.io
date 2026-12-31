import { el, random } from './dom';
import { createEye } from './effects/eye';
import { loader, loaderKinds } from './effects/loaders';
import { logoFlyers } from './effects/logos';
import { mug } from './effects/mug';
import { m } from './i18n';
import { icon, type IconName } from './icons';
import { isCalm, onModeChange } from './mode';

type Maker = () => Element;

const desktopIcons: IconName[] = ['pc', 'bin', 'floppy', 'folder', 'error', 'alert', 'hourglass', 'cursor', 'mail', 'cube', 'terminal'];
// Un ícono por cada mensaje de `popups` en i18n.ts, en el mismo orden.
const popupIcons: IconName[] = ['error', 'error', 'bin', 'alert', 'hourglass'];
const popups: Maker[] = popupIcons.map((name, i) => () =>
  el('div', { class: 'popup' }, el('b', {}, () => m().popups[i]![0]), el('p', {}, icon(name, 30), () => m().popups[i]![1])));

// Primero se elige el grupo y después el objeto, para que los más numerosos no tapen al resto.
const groups: Maker[][] = [
  logoFlyers, logoFlyers,
  desktopIcons.map((name) => () => icon(name, 72)), desktopIcons.map((name) => () => icon(name, 72)),
  popups,
  [mug, ...loaderKinds.map((kind) => () => loader(kind))],
];
const RECENT = 10;
const EYE_CHANCE = 0.06;
const small = window.matchMedia('(max-width: 720px)');

/** Objetos que cruzan la pantalla o aparecen al azar, siempre detrás de las ventanas. */
export function createFlyers(layer: HTMLElement) {
  let running = false;
  let timer = 0;
  const recent: string[] = [];

  /** Objeto al azar que no haya pasado hace poco. */
  function choose(): Maker {
    let choice: Maker = mug;
    for (let tries = 0; tries < 12; tries++) {
      const group = Math.floor(random(0, groups.length));
      const item = Math.floor(random(0, groups[group]!.length));
      choice = groups[group]![item]!;
      // Los grupos repetidos comparten contenido: se identifica por posición dentro del primero igual.
      const id = `${group < 2 ? 'logo' : group < 4 ? 'icono' : group}-${item}`;
      if (recent.includes(id)) continue;
      recent.push(id);
      if (recent.length > RECENT) recent.shift();
      break;
    }
    return choice;
  }

  function launch() {
    const holder = el('div', { class: 'flyer' });
    let animation: Animation;
    if (Math.random() < EYE_CHANCE) {
      holder.append(createEye('flyer-eye'));
      holder.style.left = `${random(4, 82)}%`;
      holder.style.top = `${random(6, 76)}%`;
      const shut = 'scaleY(0)';
      const open = 'scaleY(1)';
      animation = holder.animate(
        [{ transform: shut }, { transform: open, offset: 0.08 }, { transform: open, offset: 0.92 }, { transform: shut }],
        { duration: random(5000, 8000), easing: 'ease-in-out' });
    } else {
      holder.append(choose()());
      const rightward = Math.random() < 0.5;
      const [from, to] = rightward ? ['-420px', '100vw'] : ['100vw', '-420px'];
      const spin = random(-60, 60);
      holder.style.top = '0';
      animation = holder.animate([
        { transform: `translate(${from}, ${random(4, 72)}vh) rotate(${-spin}deg)` },
        { transform: `translate(${to}, ${random(4, 72)}vh) rotate(${spin}deg)` },
      ], { duration: random(11000, 19000) });
    }
    layer.append(holder);
    animation.onfinish = () => holder.remove();
  }

  function next() {
    if (!running) return;
    if (!document.hidden && layer.childElementCount < (small.matches ? 3 : 7)) launch();
    timer = window.setTimeout(next, random(900, 2200));
  }

  function stop() {
    running = false;
    clearTimeout(timer);
    layer.replaceChildren();
  }

  let wanted = false;
  function sync() {
    if (wanted && !isCalm()) {
      if (running) return;
      running = true;
      next();
    } else stop();
  }
  onModeChange(sync);

  return {
    start() { wanted = true; sync(); },
    stop() { wanted = false; sync(); },
  };
}
