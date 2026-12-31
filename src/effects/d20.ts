// Inspirado en el pen del dado de 20 caras en CRT verde de las referencias.
import { el, setText } from '../dom';
import { m } from '../i18n';
import { isCalm } from '../mode';

type Vec = [number, number, number];

const PHI = (1 + Math.sqrt(5)) / 2;
const LENGTH = Math.hypot(1, PHI);
const vertices: Vec[] = ([
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
] as Vec[]).map((v) => v.map((n) => n / LENGTH) as Vec);
const faces: Vec[] = [
  [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
  [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
  [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
  [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
];
const centers = faces.map((face) =>
  [0, 1, 2].map((axis) => face.reduce((sum, v) => sum + vertices[v]![axis]!, 0) / 3) as Vec);

const SIZE = 120;
const TURN = Math.PI * 2;

/** Dado de 20. `onRoll` recibe el número que quedó de frente. */
export function createD20(onRoll: (value: number) => void) {
  const canvas = el('canvas', { width: String(SIZE), height: String(SIZE), 'aria-hidden': 'true' });
  const label = el('span', { class: 'd20-label' }, () => m().die.roll);
  const button = el('button', { class: 'd20', type: 'button' }, canvas, label);
  const ctx = canvas.getContext('2d')!;
  let yaw = 0.5;
  let pitch = 0.35;
  let frame = 0;
  let last = 0;
  let roll: { from: [number, number]; to: [number, number]; start: number; value: number } | null = null;

  function rotate([x, y, z]: Vec): Vec {
    const x1 = x * Math.cos(yaw) + z * Math.sin(yaw);
    const z1 = -x * Math.sin(yaw) + z * Math.cos(yaw);
    return [x1, y * Math.cos(pitch) - z1 * Math.sin(pitch), y * Math.sin(pitch) + z1 * Math.cos(pitch)];
  }

  function draw() {
    const toScreen = ([x, y]: Vec): [number, number] => [SIZE / 2 + x * 52, SIZE / 2 - y * 52];
    const points = vertices.map((v) => toScreen(rotate(v)));
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#06140a';
    ctx.fillRect(0, 0, SIZE, SIZE);
    const visible = faces.map((face, i) => ({ face, i, center: rotate(centers[i]!) })).filter((f) => f.center[2] > 0.08);

    // Tres pasadas corridas imitan la separación de color de un monitor viejo.
    ctx.globalCompositeOperation = 'lighter';
    for (const [offset, color] of [[-1, '#802020'], [1, '#204080'], [0, '#40ff50']] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (const { face } of visible) {
        face.forEach((v, k) => {
          const [x, y] = points[v]!;
          if (k) ctx.lineTo(x + offset, y);
          else ctx.moveTo(x + offset, y);
        });
        ctx.closePath();
      }
      ctx.stroke();
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const { i, center } of visible) {
      if (center[2] < 0.35) continue;
      const [x, y] = toScreen(center);
      const front = center[2] > 0.78;
      ctx.font = `${front ? 22 : 14}px VT323, monospace`;
      ctx.fillStyle = front ? '#B6FF3B' : '#7fae86';
      ctx.fillText(String(i + 1), Math.round(x), Math.round(y));
    }
  }

  /** Giro que deja la cara indicada mirando de frente. */
  function facing(index: number): [number, number] {
    const [x, y, z] = centers[index]!;
    return [-Math.atan2(x, z), Math.atan2(y, Math.hypot(x, z))];
  }

  function finish(value: number) {
    roll = null;
    button.disabled = false;
    setText(label, () => m().die.result(value));
    onRoll(value);
  }

  function tick(now: number) {
    const delta = Math.min(50, now - last);
    last = now;
    if (roll) {
      const t = Math.min(1, (now - roll.start) / 1500);
      const ease = 1 - (1 - t) ** 3;
      yaw = roll.from[0] + (roll.to[0] - roll.from[0]) * ease;
      pitch = roll.from[1] + (roll.to[1] - roll.from[1]) * ease;
      if (t === 1) {
        draw();
        const { value } = roll;
        frame = 0;
        finish(value);
        return;
      }
    } else {
      yaw += delta * 0.0005;
      pitch += delta * 0.0002;
    }
    draw();
    frame = requestAnimationFrame(tick);
  }

  button.addEventListener('click', () => {
    if (roll) return;
    const value = 1 + Math.floor(Math.random() * 20);
    const [toYaw, toPitch] = facing(value - 1);
    if (isCalm()) {
      [yaw, pitch] = [toYaw, toPitch];
      draw();
      finish(value);
      return;
    }
    yaw %= TURN;
    pitch %= TURN;
    setText(label, () => m().die.rolling);
    button.disabled = true;
    last = performance.now();
    roll = { from: [yaw, pitch], to: [toYaw + TURN * 3, toPitch + TURN * 2], start: last, value };
    if (!frame) frame = requestAnimationFrame(tick);
  });

  return {
    button,
    start() {
      cancelAnimationFrame(frame);
      frame = 0;
      draw();
      if (isCalm()) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (roll) {
        roll = null;
        button.disabled = false;
        setText(label, () => m().die.roll);
      }
    },
  };
}
