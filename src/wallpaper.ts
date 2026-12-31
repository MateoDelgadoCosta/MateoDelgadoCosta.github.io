import { svg } from './dom';

const ringColors = ['#2b0b4a', '#4a1169', '#8a1b72', '#4a1169'];
const RATIO = 1.22;

/** Colina clásica, pero de noche y con anillos que se expanden sin fin. */
export function drawWallpaper(host: HTMLElement) {
  const rings = Array.from({ length: 22 }, (_, i) =>
    `<circle r="${(24 * RATIO ** (21 - i)).toFixed(1)}" fill="${ringColors[(21 - i) % 4]}"/>`).join('');
  // Al crecer cuatro anillos el dibujo coincide con el inicial y el ciclo no se nota.
  host.style.setProperty('--ring-zoom', String(RATIO ** 4));
  host.append(svg(`
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
      <rect class="sky" width="1600" height="900" fill="#14061F"/>
      <g class="sun" transform="translate(1130 330)"><g class="rings">${rings}</g>
        <circle r="54" fill="#FF2E93"/><ellipse rx="13" ry="46" fill="#14061F"/></g>
      <path class="hill" d="M0 700C260 560 520 600 800 690S1330 800 1600 640V900H0Z" fill="#1d5a2c"/>
      <path class="hill" d="M0 735C260 600 520 640 800 725S1330 830 1600 680V900H0Z" fill="#2b7a2a"/>
      <path class="hill" d="M0 800C300 690 560 700 860 790S1380 850 1600 760V900H0Z" fill="#3C9A2E"/>
      <path class="hill" d="M0 850C300 770 600 780 900 845S1400 880 1600 820V900H0Z" fill="#5fb52f"/>
    </svg>`));
}
