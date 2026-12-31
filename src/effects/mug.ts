// Inspirado en el pen de la taza "I □ ICON FONTS" de las referencias.
import { svg } from '../dom';

let id = 0;

export function mug() {
  const g = `mug-${id++}`;
  return svg(`
    <svg class="mug" viewBox="0 0 220 200" aria-hidden="true">
      <defs>
        <linearGradient id="${g}"><stop offset="0" stop-color="#d9c9b4"/><stop offset=".25" stop-color="#fff4dc"/><stop offset=".75" stop-color="#fff4dc"/><stop offset="1" stop-color="#c9b7a4"/></linearGradient>
      </defs>
      <path d="M150 62c60-14 62 82 0 74" fill="none" stroke="#e6d6bf" stroke-width="16"/>
      <path d="M14 34v128c0 34 140 34 140 0V34z" fill="url(#${g})"/>
      <ellipse cx="84" cy="34" rx="70" ry="22" fill="#fff4dc"/>
      <ellipse cx="84" cy="36" rx="62" ry="17" fill="#3a1450"/>
      <g font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="28" text-anchor="middle" fill="#14061F">
        <text x="70" y="92">I</text><rect x="83" y="73" width="18" height="18" fill="none" stroke="#C1121F" stroke-width="3"/>
        <text x="84" y="124">ICON</text><text x="84" y="154">FONTS</text>
      </g>
    </svg>`);
}
