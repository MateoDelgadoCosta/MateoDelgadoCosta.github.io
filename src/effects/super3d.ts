// Inspirado en el pen "Super Cool Super 3D SCSS Mixin" de las referencias.
import { el, type Label } from '../dom';

const LAYERS = 22;

function extrusion(from: string, to: string) {
  return Array.from({ length: LAYERS }, (_, i) => {
    const step = (i + 1) * 0.014;
    const mix = Math.round((i / (LAYERS - 1)) * 100);
    return `${-step}em ${-step * 0.7}em 0 color-mix(in srgb, ${to} ${mix}%, ${from})`;
  }).join(',');
}

const shadows = {
  blue: extrusion('#0b3f8f', '#2f9be0'),
  red: extrusion('#5c0710', '#c1121f'),
};

export function super3d(text: Label, tag: 'span' | 'h1' | 'h2' = 'span', side: keyof typeof shadows = 'blue') {
  const node = el(tag, { class: `super3d super3d-${side}` }, text);
  node.style.textShadow = shadows[side];
  return node;
}
