// Protector de pantalla: tuberías 3D como las de Windows, con algún ojo en los codos.
import {
  AmbientLight, CylinderGeometry, DirectionalLight, Group, Mesh, MeshPhongMaterial,
  PerspectiveCamera, Scene, SphereGeometry, Vector3, WebGLRenderer,
} from 'three';
import { el, pick, random } from '../dom';

const COLORS = ['#ff2e93', '#245edc', '#3c9a2e', '#ffe600', '#6d31d2', '#c1121f'];
const HALF = new Vector3(8, 5, 5);
const MAX_SEGMENTS = 520;
const STEP_MS = 45;
const UP = new Vector3(0, 1, 0);
const DIRECTIONS = [1, -1].flatMap((s) => [new Vector3(s, 0, 0), new Vector3(0, s, 0), new Vector3(0, 0, s)]);

interface Pipe { at: Vector3; direction: Vector3; material: MeshPhongMaterial }

export function createPipes() {
  const canvas = el('canvas');
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio));
  renderer.setClearColor('#05010a');
  const scene = new Scene();
  const camera = new PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 17);
  const sun = new DirectionalLight('#ffffff', 2.4);
  sun.position.set(4, 8, 12);
  scene.add(new AmbientLight('#ffffff', 0.9), sun);

  const tube = new CylinderGeometry(0.22, 0.22, 1, 14);
  const ball = new SphereGeometry(0.34, 20, 14);
  const eyeball = new SphereGeometry(0.5, 24, 18);
  const iris = new SphereGeometry(0.27, 18, 14);
  const pupil = new SphereGeometry(0.15, 14, 10);
  const paints = COLORS.map((color) => new MeshPhongMaterial({ color, shininess: 90 }));
  const white = new MeshPhongMaterial({ color: '#fff4dc', shininess: 120 });
  const black = new MeshPhongMaterial({ color: '#14061f' });

  let world = new Group();
  scene.add(world);
  const used = new Set<string>();
  let segments = 0;
  let pipes: Pipe[] = [];
  let frame = 0;
  let last = 0;

  const key = (p: Vector3) => p.toArray().join();
  const free = (p: Vector3) =>
    Math.abs(p.x) <= HALF.x && Math.abs(p.y) <= HALF.y && Math.abs(p.z) <= HALF.z && !used.has(key(p));

  function put(geometry: CylinderGeometry | SphereGeometry, material: MeshPhongMaterial, at: Vector3) {
    const mesh = new Mesh(geometry, material);
    mesh.position.copy(at);
    world.add(mesh);
    return mesh;
  }

  function joint(at: Vector3, material: MeshPhongMaterial) {
    if (Math.random() > 0.1) {
      put(ball, material, at);
      return;
    }
    const gaze = camera.position.clone().sub(at).normalize();
    put(eyeball, white, at);
    put(iris, paints[0]!, at.clone().addScaledVector(gaze, 0.3));
    put(pupil, black, at.clone().addScaledVector(gaze, 0.46));
  }

  function spawn(): Pipe {
    let at = new Vector3();
    for (let tries = 0; tries < 60; tries++) {
      at = new Vector3(random(-HALF.x, HALF.x), random(-HALF.y, HALF.y), random(-HALF.z, HALF.z)).round();
      if (free(at)) break;
    }
    used.add(key(at));
    const material = pick(paints);
    joint(at, material);
    return { at, direction: pick(DIRECTIONS), material };
  }

  function grow(pipe: Pipe): Pipe {
    const options = DIRECTIONS.filter((d) => free(pipe.at.clone().add(d)));
    if (!options.length) return spawn();
    const straight = options.includes(pipe.direction) && Math.random() < 0.72;
    const direction = straight ? pipe.direction : pick(options);
    if (direction !== pipe.direction) joint(pipe.at, pipe.material);
    put(tube, pipe.material, pipe.at.clone().addScaledVector(direction, 0.5)).quaternion.setFromUnitVectors(UP, direction);
    const at = pipe.at.clone().add(direction);
    used.add(key(at));
    segments++;
    return { ...pipe, at, direction };
  }

  function restart() {
    scene.remove(world);
    world = new Group();
    scene.add(world);
    used.clear();
    segments = 0;
    pipes = [spawn(), spawn(), spawn()];
  }

  function tick(now: number) {
    if (now - last >= STEP_MS) {
      last = now;
      if (segments > MAX_SEGMENTS) restart();
      pipes = pipes.map(grow);
      renderer.render(scene, camera);
    }
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);
  restart();
  frame = requestAnimationFrame(tick);

  return {
    canvas,
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      [tube, ball, eyeball, iris, pupil].forEach((geometry) => geometry.dispose());
      [...paints, white, black].forEach((material) => material.dispose());
      renderer.dispose();
    },
  };
}
