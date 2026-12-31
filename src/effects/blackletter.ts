// Inspirado en el pen "aftermath" (letra gótica roja y blanca) de las referencias.
import { el, type Label } from '../dom';

export const blackletter = (text: Label, tag: 'span' | 'h1' | 'h2' = 'span') =>
  el(tag, { class: 'blackletter' }, text);
