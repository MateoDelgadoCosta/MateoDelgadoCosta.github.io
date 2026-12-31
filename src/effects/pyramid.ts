// Inspirado en el pen de la pirámide arcoíris de las referencias.
import { el } from '../dom';
import { isCalm } from '../mode';

type Point = [number, number, number];

const DROP_MS = 650;
const STAGGER_MS = 420;
const TILT = 0.34;

function shade(hex: string, amount: number) {
  const value = parseInt(hex.slice(1), 16);
  const channel = (shift: number) => Math.min(255, Math.round(((value >> shift) & 255) * amount));
  return `rgb(${channel(16)} ${channel(8)} ${channel(0)})`;
}

/** Pirámide que se arma piso por piso. `onFloor` avisa cuando un piso aterriza. */
export function createPyramid(colors: string[], onFloor: (index: number) => void) {
  const canvas = el('canvas', { class: 'pyramid', width: '440', height: '400', 'aria-hidden': 'true' });
  const ctx = canvas.getContext('2d')!;
  const floors = colors.length;
  let frame = 0;
  let startedAt = 0;
  let landed = 0;
  let highlighted = -1;

  function project([x, y, z]: Point, angle: number): [number, number] {
    const rx = x * Math.cos(angle) + z * Math.sin(angle);
    const rz = -x * Math.sin(angle) + z * Math.cos(angle);
    const ry = y * Math.cos(TILT) - rz * Math.sin(TILT);
    const depth = 4.6 - (y * Math.sin(TILT) + rz * Math.cos(TILT));
    const scale = 540 / depth;
    return [220 + rx * scale, 185 - ry * scale];
  }

  function polygon(points: Point[], angle: number, color: string) {
    const flat = points.map((p) => project(p, angle));
    // Área con signo: descarta las caras que miran hacia atrás.
    const area = flat.reduce((sum, [x, y], i) => {
      const [nx, ny] = flat[(i + 1) % flat.length]!;
      return sum + x * ny - nx * y;
    }, 0);
    if (area >= 0) return;
    ctx.beginPath();
    flat.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function draw(elapsed: number, angle: number) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < floors; i++) {
      const progress = Math.min(1, Math.max(0, (elapsed - i * STAGGER_MS) / DROP_MS));
      if (!progress) break;
      const fall = (1 - progress) ** 3 * 1.4;
      const gap = 0.035;
      const y0 = -0.9 + (i / floors) * 1.8 + fall;
      const y1 = -0.9 + ((i + 1) / floors) * 1.8 - gap + fall;
      const r0 = 1.05 * (1 - i / floors);
      const r1 = 1.05 * (1 - (i + 1) / floors);
      const ring = (r: number, y: number): Point[] => [[-r, y, r], [r, y, r], [r, y, -r], [-r, y, -r]];
      const low = ring(r0, y0);
      const high = ring(r1, y1);
      const light = i === highlighted ? 1.35 : 1;
      ctx.globalAlpha = progress * (highlighted >= 0 && i !== highlighted ? 0.45 : 1);
      for (let side = 0; side < 4; side++) {
        const next = (side + 1) % 4;
        const facing = Math.cos(angle - (side * Math.PI) / 2 + 0.5);
        polygon([low[side]!, low[next]!, high[next]!, high[side]!], angle, shade(colors[i]!, light * (0.72 + 0.28 * facing)));
      }
      if (r1 > 0.01) polygon(high, angle, shade(colors[i]!, light * 1.15));
    }
    ctx.globalAlpha = 1;
  }

  function notify(count: number) {
    while (landed < count) onFloor(landed++);
  }

  function tick(now: number) {
    const elapsed = now - startedAt;
    notify(Math.min(floors, Math.max(0, Math.floor((elapsed - DROP_MS) / STAGGER_MS) + 1)));
    draw(elapsed, 0.45 + elapsed * 0.00025);
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function build() {
    stop();
    landed = 0;
    if (isCalm()) {
      notify(floors);
      draw(Infinity, 0.45);
      return;
    }
    startedAt = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function highlight(index: number) {
    highlighted = index;
    if (!frame && landed === floors) draw(Infinity, 0.45);
  }

  return { canvas, build, stop, highlight };
}
