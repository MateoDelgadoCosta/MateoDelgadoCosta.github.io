// Inspirado en el pen "The Cube" (cubo Rubik jugable) de las referencias.
import {
  BoxGeometry, Color, Group, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry,
  Quaternion, Raycaster, Scene, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { el } from '../dom';
import { m } from '../i18n';
import { isCalm } from '../mode';

const FACES: { normal: Vector3; color: string }[] = [
  { normal: new Vector3(1, 0, 0), color: '#245EDC' },
  { normal: new Vector3(-1, 0, 0), color: '#3C9A2E' },
  { normal: new Vector3(0, 1, 0), color: '#FFF4DC' },
  { normal: new Vector3(0, -1, 0), color: '#FFE600' },
  { normal: new Vector3(0, 0, 1), color: '#FF2E93' },
  { normal: new Vector3(0, 0, -1), color: '#C1121F' },
];
const AXES = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)];

// Movimientos en notación estándar: eje de la cara, girando en sentido horario visto de frente.
const MOVES: Record<string, Vector3> = {
  U: new Vector3(0, 1, 0), D: new Vector3(0, -1, 0), L: new Vector3(-1, 0, 0),
  R: new Vector3(1, 0, 0), F: new Vector3(0, 0, 1), B: new Vector3(0, 0, -1),
};

interface Turn {
  /** Eje con signo: gira 90° positivos a su alrededor. */
  axis: Vector3;
  /** Posición de la capa sobre ese eje: -1, 0 o 1. */
  layer: number;
  ms: number;
}

const formatTime = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

export function createCube() {
  const canvas = el('canvas', { class: 'cube-canvas', role: 'img', 'aria-label': m().cube.label });
  const status = el('p', { class: 'cube-status', role: 'status' }, m().cube.solved);
  const clock = el('span', { class: 'cube-clock' }, '0:00');

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 9.5);
  const root = new Group();
  scene.add(root);

  const box = new BoxGeometry(0.98, 0.98, 0.98);
  const plane = new PlaneGeometry(0.84, 0.84);
  const plastic = new MeshBasicMaterial({ color: '#14061F' });
  const paints = FACES.map(({ color }) => new MeshBasicMaterial({ color: new Color(color) }));
  const cubies: Group[] = [];

  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const cubie = new Group();
    cubie.position.set(x, y, z);
    cubie.userData.home = cubie.position.clone();
    cubie.add(new Mesh(box, plastic));
    FACES.forEach(({ normal }, i) => {
      if (cubie.position.dot(normal) !== 1) return;
      const sticker = new Mesh(plane, paints[i]);
      sticker.position.copy(normal).multiplyScalar(0.495);
      sticker.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), normal);
      sticker.userData = { face: i, normal };
      cubie.add(sticker);
    });
    root.add(cubie);
    cubies.push(cubie);
  }

  const queue: Turn[] = [];
  let active: { turn: Turn; pivot: Group; start: number; members: Group[] } | null = null;
  let frame = 0;
  let playing = false;
  let mixing = false;
  let startedAt = 0;

  const resetView = () => root.rotation.set(0.5, -0.65, 0);
  resetView();

  const render = () => renderer.render(scene, camera);
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  function solved() {
    const seen = new Map<string, number>();
    for (const cubie of cubies) for (const child of cubie.children) {
      const { face, normal } = child.userData as { face?: number; normal?: Vector3 };
      if (face === undefined || !normal) continue;
      const side = normal.clone().applyQuaternion(cubie.quaternion).round().toArray().map((n) => n + 0).join();
      if (seen.has(side) && seen.get(side) !== face) return false;
      seen.set(side, face);
    }
    return true;
  }

  function settle() {
    const { pivot, members, turn } = active!;
    pivot.quaternion.setFromAxisAngle(turn.axis, Math.PI / 2);
    pivot.updateMatrixWorld();
    for (const cubie of members) {
      root.attach(cubie);
      cubie.position.round();
      // Se redondea la matriz para que el error no se acumule con los giros.
      const matrix = new Matrix4().makeRotationFromQuaternion(cubie.quaternion);
      matrix.elements = matrix.elements.map(Math.round) as typeof matrix.elements;
      cubie.quaternion.setFromRotationMatrix(matrix);
    }
    root.remove(pivot);
    active = null;
    if (queue.length) return;
    if (mixing) {
      mixing = false;
      playing = true;
      startedAt = performance.now();
      status.textContent = m().cube.ready;
    } else if (solved()) {
      status.textContent = playing ? m().cube.win(formatTime(performance.now() - startedAt)) : m().cube.solved;
      playing = false;
    } else {
      status.textContent = m().cube.unsolved;
    }
  }

  function tick(now: number) {
    frame = 0;
    if (!active && queue.length) {
      const turn = queue.shift()!;
      const members = cubies.filter((c) => Math.round(c.position.dot(turn.axis)) === turn.layer);
      const pivot = new Group();
      root.add(pivot);
      members.forEach((c) => pivot.attach(c));
      active = { turn, pivot, members, start: now };
    }
    if (active) {
      const t = active.turn.ms ? Math.min(1, (now - active.start) / active.turn.ms) : 1;
      active.pivot.quaternion.setFromAxisAngle(active.turn.axis, (Math.PI / 2) * (1 - (1 - t) ** 3));
      if (t === 1) settle();
    }
    if (playing) clock.textContent = formatTime(now - startedAt);
    render();
    if (active || queue.length || playing) wake();
  }

  function push(axis: Vector3, layer: number, ms = isCalm() ? 0 : 220) {
    queue.push({ axis: axis.clone(), layer, ms });
    wake();
  }

  function scramble() {
    if (mixing) return;
    mixing = true;
    playing = false;
    clock.textContent = '0:00';
    status.textContent = m().cube.scrambling;
    let previous = -1;
    for (let i = 0; i < 20; i++) {
      let axis = Math.floor(Math.random() * 3);
      if (axis === previous) axis = (axis + 1) % 3;
      previous = axis;
      push(AXES[axis]!.clone().multiplyScalar(Math.random() < 0.5 ? 1 : -1), Math.random() < 0.5 ? 1 : -1, isCalm() ? 0 : 70);
    }
  }

  function reset() {
    queue.length = 0;
    if (active) {
      active.members.forEach((c) => root.attach(c));
      root.remove(active.pivot);
      active = null;
    }
    for (const cubie of cubies) {
      cubie.position.copy(cubie.userData.home as Vector3);
      cubie.quaternion.identity();
    }
    mixing = playing = false;
    clock.textContent = '0:00';
    status.textContent = m().cube.solved;
    resetView();
    wake();
  }

  // Arrastrar una cara gira su capa; arrastrar el fondo gira el cubo entero.
  const raycaster = new Raycaster();
  let drag: { x: number; y: number; hit: { point: Vector3; normal: Vector3; cell: Vector3 } | null; done: boolean } | null = null;

  canvas.addEventListener('pointerdown', (event) => {
    if (drag) return;
    canvas.setPointerCapture(event.pointerId);
    const rect = canvas.getBoundingClientRect();
    raycaster.setFromCamera(new Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((event.clientY - rect.top) / rect.height) * 2,
    ), camera);
    const found = active || mixing ? undefined : raycaster.intersectObjects(cubies, true)[0];
    let hit = null;
    if (found?.face) {
      const toRoot = root.quaternion.clone().invert();
      const normal = found.face.normal.clone()
        .applyQuaternion(found.object.getWorldQuaternion(new Quaternion())).applyQuaternion(toRoot).round();
      const cell = (found.object.parent as Group).position.clone();
      hit = { point: root.worldToLocal(found.point.clone()), normal, cell };
    }
    drag = { x: event.clientX, y: event.clientY, hit, done: false };
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!drag || drag.done) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.hit) {
      root.quaternion.premultiply(new Quaternion().setFromAxisAngle(AXES[1]!, dx * 0.01));
      root.quaternion.premultiply(new Quaternion().setFromAxisAngle(AXES[0]!, dy * 0.01));
      drag.x = event.clientX;
      drag.y = event.clientY;
      wake();
      return;
    }
    if (Math.hypot(dx, dy) < 12) return;
    drag.done = true;
    const { point, normal, cell } = drag.hit;
    const toScreen = (p: Vector3) => {
      const v = root.localToWorld(p.clone()).project(camera);
      return new Vector2(v.x, -v.y);
    };
    const origin = toScreen(point);
    const pull = new Vector2(dx, dy).normalize();
    let best = { score: 0, direction: AXES[0]! };
    for (const axis of AXES) {
      if (Math.abs(axis.dot(normal)) > 0.5) continue;
      const score = toScreen(point.clone().addScaledVector(axis, 0.5)).sub(origin).normalize().dot(pull);
      if (Math.abs(score) > Math.abs(best.score)) best = { score, direction: axis };
    }
    const axis = normal.clone().cross(best.direction).multiplyScalar(Math.sign(best.score) || 1).round();
    push(axis, Math.round(cell.dot(axis)));
  });
  const release = () => { drag = null; };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  const button = (text: string, label: string, action: () => void) => {
    const node = el('button', { class: 'xp-button', type: 'button', 'aria-label': label }, text);
    node.addEventListener('click', action);
    return node;
  };
  const names = m().cube.faces;
  const keys = Object.entries(MOVES).flatMap(([key, axis]) => {
    // Horario visto de frente equivale a -90° alrededor de la normal.
    const move = (direction: 1 | -1) => () => {
      if (mixing) return;
      const signed = axis.clone().multiplyScalar(-direction);
      push(signed, -direction);
    };
    return [
      button(key, m().cube.turn(names[key]!, false), move(1)),
      button(`${key}'`, m().cube.turn(names[key]!, true), move(-1)),
    ];
  });

  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render();
  });
  resize.observe(canvas);

  const element = el('div', { class: 'cube' },
    canvas,
    el('div', { class: 'cube-info' }, status, clock),
    el('div', { class: 'cube-actions' }, button(m().cube.scramble, m().cube.scramble, scramble), button(m().cube.reset, m().cube.reset, reset)),
    el('div', { class: 'cube-keys' }, ...keys));

  return {
    element,
    dispose() {
      cancelAnimationFrame(frame);
      frame = -1;
      resize.disconnect();
      box.dispose();
      plane.dispose();
      [plastic, ...paints].forEach((material) => material.dispose());
      renderer.dispose();
    },
  };
}
