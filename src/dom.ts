import { bind } from './i18n';

/** Un texto fijo, o una función que lo devuelve en el idioma actual. */
export type Label = string | (() => string);
type Child = Node | Label;

function toNode(child: Child): Node | string {
  if (typeof child !== 'function') return child;
  const node = document.createTextNode('');
  bind(node, (text) => { text.data = child(); });
  return node;
}

/** Crea un elemento. Los hijos de texto se insertan como texto, nunca como HTML. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, Label | boolean> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false) continue;
    if (typeof value === 'function') bind<HTMLElement>(node, (target) => target.setAttribute(key, value()));
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.map(toNode));
  return node;
}

/** Cambia el texto de un elemento por otro que sigue al idioma. */
export const setText = (node: Element, text: Label) => node.replaceChildren(toNode(text));

/** Convierte un SVG escrito en el código (sin datos externos) en un elemento. */
export function svg(markup: string): SVGSVGElement {
  const holder = document.createElement('template');
  holder.innerHTML = markup.trim();
  return holder.content.firstElementChild as SVGSVGElement;
}

export const random = (min: number, max: number) => min + Math.random() * (max - min);
export const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;
