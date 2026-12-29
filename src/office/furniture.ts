import * as THREE from 'three';
import type { Builder, Item } from '../world/builder';
import type { Mat } from '../world/textures';
import { rooms, STREET } from './plan';

const HALF = Math.PI / 2;

// `turn` is in degrees. 0 looks south (to the street), 90 west, 180 north, -90 east.

function officeChair(b: Builder, x: number, z: number, turn: number, light = false): void {
  const frame: Mat = light ? 'steel' : 'black';
  const c = b.item(x, z, turn);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    c.add(new THREE.BoxGeometry(0.29, 0.035, 0.05), Math.cos(a) * 0.15, 0.08, Math.sin(a) * 0.15, frame, 0, -a, 0);
    c.ball(Math.cos(a) * 0.29, 0.035, Math.sin(a) * 0.29, 0.035, 'rubber');
  }
  c.rod(0, 0.08, 0, 0.03, 0.34, frame);
  c.add(new THREE.CylinderGeometry(0.27, 0.25, 0.08, 20), 0, 0.46, 0, 'softBlack');
  c.box(0, 0.42, 0.05, 0.48, 0.075, 0.4, 'softBlack');
  c.box(0, 0.42, -0.24, 0.05, 0.2, 0.04, frame);
  c.box(0, 0.58, -0.27, 0.46, 0.5, 0.035, 'softBlack', -0.12);
  for (const y of [0.62, 0.72, 0.82, 0.92]) c.box(0, y, -0.26, 0.4, 0.015, 0.05, frame, -0.12);
  for (const side of [-1, 1]) c.box(side * 0.27, 0.66, 0, 0.05, 0.035, 0.28, frame).box(side * 0.27, 0.45, -0.08, 0.03, 0.22, 0.04, frame);
  if (light) c.box(0, 1.12, -0.32, 0.3, 0.16, 0.05, 'softBlack');
  c.solid(0.5, 1, 0.5);
}

function blueChair(b: Builder, x: number, z: number, turn: number): void {
  const c = b.item(x, z, turn);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    c.add(new THREE.BoxGeometry(0.27, 0.03, 0.045), Math.cos(a) * 0.14, 0.08, Math.sin(a) * 0.14, 'black', 0, -a, 0);
    c.ball(Math.cos(a) * 0.27, 0.03, Math.sin(a) * 0.27, 0.03, 'rubber');
  }
  c.rod(0, 0.08, 0, 0.028, 0.36, 'black');
  c.ball(0, 0.47, 0.02, 0.24, 'navyChair', 0.2, 0.95);
  c.add(new THREE.SphereGeometry(0.25, 18, 12).scale(1, 0.85, 0.18), 0, 0.74, -0.24, 'navyChair', -0.15);
  c.box(0, 0.46, -0.23, 0.1, 0.16, 0.03, 'navyChair');
  c.solid(0.46, 0.9, 0.46);
}

function foldingChair(b: Builder, x: number, z: number, turn: number): void {
  const c = b.item(x, z, turn).box(0, 0.44, 0, 0.4, 0.04, 0.38, 'black').box(0, 0.76, -0.2, 0.4, 0.14, 0.02, 'black');
  for (const side of [-1, 1]) {
    c.box(side * 0.19, 0, -0.02, 0.025, 0.47, 0.025, 'bronze', 0.45).box(side * 0.19, 0, 0, 0.025, 0.9, 0.025, 'bronze', -0.25);
  }
  c.solid(0.42, 0.85, 0.42);
}

function desk(b: Builder, x: number, z: number, turn: number, w: number, d: number, top: Mat = 'whiteTop', legs: Mat = 'black', h = 0.75): Item {
  const t = b.item(x, z, turn).box(0, h - 0.045, 0, w, 0.045, d, top);
  for (const side of [-1, 1]) {
    const lx = side * (w / 2 - 0.06);
    for (const front of [-1, 1]) t.box(lx, 0, front * (d / 2 - 0.05), 0.05, h - 0.045, 0.05, legs);
    t.box(lx, 0.02, 0, 0.05, 0.04, d - 0.1, legs);
  }
  t.box(0, h - 0.1, 0, w - 0.1, 0.05, 0.04, legs);
  return t.solid(w, h, d);
}

function airConditioner(b: Builder, x: number, z: number, turn: number): void {
  b.item(x, z, turn).box(0, 2.72, 0.11, 0.95, 0.3, 0.2, 'white').box(0, 2.74, 0.215, 0.85, 0.05, 0.01, 'steel');
}

function fan(b: Builder, x: number, z: number, y = 0, ceiling = 3.4): void {
  const f = b.item(x, z, 20, y).rod(0, ceiling - 0.45, 0, 0.012, 0.45, 'white').rod(0, ceiling - 0.52, 0, 0.1, 0.1, 'white', 0.08);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    f.add(new THREE.BoxGeometry(0.5, 0.012, 0.13), Math.cos(a) * 0.36, ceiling - 0.47, Math.sin(a) * 0.36, 'white', 0, -a, 0);
  }
}

/** Upright blinds in front of a window. */
function blinds(b: Builder, x: number, z: number, turn: number, w: number, bottom: number, top: number, mat: Mat = 'blind'): void {
  const c = b.item(x, z, turn).box(0, top, 0, w, 0.05, 0.06, 'steel');
  const count = Math.round(w / 0.115);
  for (let i = 0; i < count; i++) {
    if (i % 7 === 5) continue;
    c.add(new THREE.BoxGeometry(0.1, top - bottom, 0.006), (i + 0.5) * (w / count) - w / 2, (top + bottom) / 2, 0, mat, 0, 0.45, 0);
  }
}

function board(b: Builder, x: number, y: number, z: number, turn: number, w: number, h: number, mat: Mat, frame: Mat = 'black'): void {
  b.item(x, z, turn).box(0, y - h / 2, 0.012, w + 0.03, h + 0.03, 0.02, frame).picture(0, y, 0.025, w, h, mat);
}

/** A brown plate with switches or sockets. */
function wallPlate(b: Builder, x: number, y: number, z: number, turn: number): void {
  b.item(x, z, turn).box(0, y - 0.045, 0.007, 0.17, 0.09, 0.014, 'darkWood').box(-0.035, y - 0.02, 0.016, 0.04, 0.04, 0.006, 'softBlack').box(0.035, y - 0.02, 0.016, 0.04, 0.04, 0.006, 'softBlack');
}

type Spot = [number, number, number];

/** A bent pipe, hose or wire through these points. */
const tube = (points: Spot[], r: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), points.length * 8, r, 7);

function smallPoster(b: Builder, x: number, y: number, z: number, turn: number, stripe: Mat): void {
  b.item(x, z, turn).box(0, y, 0.01, 0.17, 0.23, 0.015, 'black').box(0, y + 0.13, 0.019, 0.12, 0.05, 0.005, stripe).box(0, y + 0.05, 0.019, 0.12, 0.03, 0.005, 'white');
}

function carton(b: Builder, x: number, z: number, turn: number, w: number, h: number, d: number, at = 0): void {
  b.item(x, z, turn).box(0, at, 0, w, h, d, 'carton').box(0, at + h, 0, 0.06, 0.004, d, 'shelfWood').solid(w, h, d, 0, 0, at);
}

function sofa(b: Builder, x: number, z: number, turn: number, w: number): void {
  const s = b.item(x, z, turn).box(0, 0.08, 0, w, 0.26, 0.8, 'sofa').box(0, 0.3, -0.31, w, 0.5, 0.2, 'sofa', -0.12);
  const seats = Math.max(1, Math.round((w - 0.4) / 0.65));
  const each = (w - 0.4) / seats;
  for (let i = 0; i < seats; i++) {
    const sx = -w / 2 + 0.2 + each * (i + 0.5);
    s.box(sx, 0.34, 0.08, each - 0.02, 0.13, 0.62, 'sofa').add(new THREE.CapsuleGeometry(0.1, each - 0.24, 4, 10), sx, 0.68, -0.2, 'sofa', 0, 0, HALF);
  }
  for (const side of [-1, 1]) {
    s.box(side * (w / 2 - 0.1), 0.08, 0.02, 0.2, 0.42, 0.78, 'sofa').add(new THREE.CylinderGeometry(0.11, 0.11, 0.78, 14), side * (w / 2 - 0.1), 0.52, 0.02, 'sofa', HALF);
  }
  s.solid(w, 0.8, 0.8);
}

function glassWall(b: Builder, wall: 'x' | 'z', at: number, from: number, to: number, top: number, panes = Math.max(1, Math.round((to - from) / 1.15))): void {
  const w = to - from;
  const middle = (from + to) / 2;
  const item = wall === 'x' ? b.item(middle, at) : b.item(at, middle, 90);
  for (let i = 0; i <= panes; i++) item.box(-w / 2 + (i * w) / panes, 0, 0, 0.055, top, 0.07, 'bronze');
  for (const y of [0, top - 0.06]) item.box(0, y, 0, w, 0.06, 0.07, 'bronze');
  item.box(0, 0.06, 0, w, 1.15, 0.012, 'glassFrost').box(0, 1.21, 0, w, top - 1.27, 0.01, 'glassClear').solid(w, top, 0.08);
}

function sink(b: Builder, x: number, z: number, turn: number, mat: Mat): void {
  const s = b.item(x, z, turn).rod(0, 0, 0.16, 0.1, 0.66, mat, 0.075, 16);
  s.add(new THREE.CylinderGeometry(0.27, 0.13, 0.17, 24).scale(1, 1, 0.8), 0, 0.74, 0.23, mat);
  s.add(new THREE.TorusGeometry(0.25, 0.028, 10, 28).scale(1, 0.8, 1), 0, 0.825, 0.23, mat, HALF);
  s.rod(0, 0.83, 0.05, 0.018, 0.13, 'steel').add(new THREE.BoxGeometry(0.025, 0.025, 0.14), 0, 0.95, 0.11, 'steel');
  s.solid(0.5, 0.85, 0.45, 0, 0.22);
}

function squatToilet(b: Builder, x: number, z: number, y: number, turn: number): void {
  const t = b.item(x, z, turn, y).box(0, 0, 0, 0.44, 0.03, 0.62, 'ceramic');
  t.add(new THREE.CylinderGeometry(0.1, 0.07, 0.012, 20).scale(1, 1, 2.2), 0, 0.033, 0.02, 'steel');
  for (const side of [-1, 1]) t.box(side * 0.165, 0.03, 0, 0.08, 0.012, 0.3, 'white');
}

function tree(b: Builder, x: number, z: number, h: number, r: number, y = STREET): void {
  const t = b.item(x, z, x * 40, y).rod(0, 0, 0, 0.13, h * 0.62, 'bark', 0.08);
  t.add(new THREE.CylinderGeometry(0.03, 0.06, r * 1.1, 7), r * 0.3, h * 0.6, 0, 'bark', 0, 0, -0.8).add(new THREE.CylinderGeometry(0.03, 0.06, r * 1.1, 7), -r * 0.3, h * 0.6, 0.1, 'bark', 0, 0, 0.8);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4;
    const k = Math.sqrt((i + 0.5) / 26);
    t.add(new THREE.IcosahedronGeometry(r * (0.42 - k * 0.12), 1), Math.cos(a) * r * k, h * 0.78 + Math.sin(i * 1.7) * r * 0.34 * (1.1 - k * 0.6), Math.sin(a) * r * k, 'leaf', i, i * 2, 0);
  }
  t.solid(0.24, 2.5, 0.24);
}

function bush(b: Builder, x: number, z: number, r: number, flowers = 0): void {
  const g = b.item(x, z, x * 77, -0.15);
  for (let i = 0; i < 5; i++) g.add(new THREE.IcosahedronGeometry(r * 0.6, 1), Math.cos(i * 1.3) * r * 0.45, r * (0.5 + (i % 3) * 0.35), Math.sin(i * 1.3) * r * 0.45, 'leaf', i, i, 0);
  for (let i = 0; i < flowers; i++) g.ball(Math.cos(i * 2.1) * r * 0.7, r * (0.9 + (i % 3) * 0.3), Math.sin(i * 2.1) * r * 0.7, 0.035, 'flower');
}

function solarPanel(b: Builder, x: number, z: number, y: number, turn: number, w: number, d: number, height: number): void {
  const p = b.item(x, z, turn, y);
  p.add(new THREE.BoxGeometry(w, 0.04, d), 0, height, 0, 'solar', 0.22).add(new THREE.BoxGeometry(w + 0.03, 0.03, d + 0.03), 0, height - 0.012, 0, 'steel', 0.22);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.box(sx * w * 0.38, 0, sz * d * 0.32, 0.06, height - sz * d * 0.07, 0.06, 'steel').box(sx * w * 0.38, 0, sz * d * 0.32, 0.22, 0.12, 0.22, 'brick');
  p.solid(w, height + 0.25, d);
}

function motorcycle(b: Builder, x: number, z: number, turn: number): void {
  const m = b.item(x, z, turn, STREET);
  for (const wx of [-0.62, 0.62]) {
    m.add(new THREE.TorusGeometry(0.27, 0.045, 10, 28), wx, 0.31, 0, 'rubber').add(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 12), wx, 0.31, 0, 'steel', HALF);
    for (let i = 0; i < 4; i++) m.add(new THREE.BoxGeometry(0.5, 0.008, 0.008), wx, 0.31, 0, 'steel', 0, 0, (i * Math.PI) / 4);
  }
  m.add(new THREE.CapsuleGeometry(0.13, 0.32, 6, 14), 0.16, 0.76, 0, 'red', 0, 0, HALF - 0.15).add(new THREE.CapsuleGeometry(0.1, 0.5, 6, 12), -0.38, 0.76, 0, 'black', 0, 0, HALF);
  m.box(0.05, 0.28, 0, 0.36, 0.3, 0.24, 'darkSteel').add(new THREE.CylinderGeometry(0.035, 0.035, 0.8, 10), -0.45, 0.28, 0.14, 'steel', 0, 0, HALF);
  m.add(new THREE.CylinderGeometry(0.022, 0.022, 0.75, 8), 0.53, 0.62, 0, 'steel', 0, 0, 0.3).add(new THREE.CylinderGeometry(0.015, 0.015, 0.62, 8), 0.42, 0.98, 0, 'black', HALF);
  m.ball(0.56, 0.84, 0, 0.09, 'white').box(-0.68, 0.58, 0, 0.3, 0.03, 0.14, 'red').box(0.62, 0.57, 0, 0.3, 0.03, 0.1, 'red');
  m.solid(1.7, 1, 0.5);
}

/** The slope at a gate. It is flat between the gate posts, then goes down to the street. */
function slope(b: Builder, x0: number, x1: number, top: number, mat: Mat): void {
  const [z0, z1, z2] = [20.1, 20.45, 23.4];
  b.structure({ x0, x1, z0, z1, y0: STREET - 0.3, y1: top }, mat);
  const wedge = new THREE.BoxGeometry(x1 - x0, 1, z2 - z1);
  const at = wedge.getAttribute('position');
  for (let i = 0; i < at.count; i++) at.setY(i, at.getY(i) < 0 ? STREET - 0.3 : at.getZ(i) < 0 ? top : STREET + 0.01);
  wedge.computeVertexNormals();
  b.item((x0 + x1) / 2, (z1 + z2) / 2, 0, 0).add(wedge, 0, 0, 0, mat);
  // The feet walk on many very low steps, which feels like a slope.
  const parts = 50;
  for (let i = 0; i < parts; i++) {
    const [a, c] = [i / parts, (i + 1) / parts];
    b.block({ x0, x1, z0: z1 + (z2 - z1) * a, z1: z1 + (z2 - z1) * c, y0: STREET - 0.3, y1: top + (STREET - top) * (a + c) / 2 });
  }
}

function insideRooms(b: Builder): void {
  // Entrance hall
  const table = b.item(5.65, 12.95, 0).box(0, 0.7, 0, 0.95, 0.04, 1.5, 'tableBlue').box(0, 0.741, 0, 0.02, 0.003, 1.5, 'white').solid(0.95, 0.74, 1.5);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) table.box(sx * 0.4, 0, sz * 0.65, 0.04, 0.7, 0.04, 'steel');
  b.item(9.2, 14.2).box(0, 0, 0, 1.1, 0.012, 0.55, 'rubber');
  fan(b, 9, 13);
  // Main hall
  foldingChair(b, 2.0, 8.95, 180);
  carton(b, 2.6, 8.9, 0, 0.55, 0.62, 0.45);
  carton(b, 2.62, 8.88, 8, 0.6, 0.42, 0.5, 0.62);
  // North wall: table with poster, and the cabin in the corner
  // The table beside the cabin is 6 feet long, for three people.
  for (const [x, z, turn] of [[5.72, 5.02, 168], [6.33, 4.98, 184], [6.93, 5.04, 195]] as const) blueChair(b, x, z, turn);
  const side = desk(b, 6.335, 4.4, 0, 1.83, 0.56, 'whiteTop');
  side.box(0, 0.702, 0.284, 1.83, 0.05, 0.012, 'shelfWood').box(-0.921, 0.702, 0, 0.012, 0.05, 0.56, 'shelfWood').box(-0.72, 0.75, -0.05, 0.2, 0.05, 0.1, 'white').box(-0.72, 0.765, 0.001, 0.2, 0.025, 0.002, 'tableBlue');
  wallPlate(b, 5.6, 1.1, 4.1, 0);
  b.item(5.76, 4.1).box(0, 1.09, 0.012, 0.04, 0.15, 0.022, 'white').box(0, 1.19, 0.024, 0.026, 0.03, 0.002, 'black');
  board(b, 6.45, 1.95, 4.1, 0, 0.36, 0.8, 'poster-focus');
  // A security camera, a smoke alarm, and the banner in its niche
  b.item(10.55, 4.1).box(0, 3.1, 0.05, 0.07, 0.06, 0.1, 'white').ball(0, 3.06, 0.11, 0.055, 'white').ball(0, 3.05, 0.15, 0.03, 'black');
  b.item(8.3, 4.1).ball(0, 3.05, 0.01, 0.06, 'white').ball(0, 3.04, 0.055, 0.025, 'black');
  b.item(10.9, 7.6, 90).add(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 20), 0, 2.85, 0.015, 'white', HALF).ball(0, 2.85, 0.03, 0.012, 'black');
  b.item(10.97, 7.6, 90).picture(0, 1.75, 0, 0.91, 1.58, 'banner');
  for (const z of [6.875, 7.6, 8.325]) b.item(10.94, z, 90).rod(0, 2.53, 0, 0.035, 0.018, 'lamp');
  // The electricity boxes on the wall beside the stairs
  b.item(4.55, 9.2, 180).box(0, 1.27, 0.02, 0.42, 0.58, 0.04, 'whiteWall').picture(0, 1.56, 0.043, 0.42, 0.58, 'power-panel');
  b.item(4.6, 9.2, 180).box(0, 2.42, 0.008, 0.46, 0.17, 0.016, 'white').picture(0, 2.505, 0.018, 0.46, 0.17, 'power-boxes');
  // The wires above the washroom, and the box beside its door
  const wires = b.item(1.5, 2.25, 0, 2.7);
  for (let i = 0; i < 5; i++) wires.add(new THREE.TorusGeometry(0.14 + i * 0.03, 0.005, 5, 20, Math.PI), i * 0.1 - 0.2, 0, i * 0.02 - 0.04, 'black', 0, i * 0.35);
  const router = b.item(1.72, 2.3).box(0, 2.0, 0.03, 0.13, 0.13, 0.05, 'white').box(-0.09, 2.11, 0.04, 0.16, 0.008, 0.008, 'white').box(-0.09, 2.07, 0.04, 0.16, 0.008, 0.008, 'white');
  router.add(tube([[-0.45, 2.71, 0.01], [-0.42, 2.2, 0.012], [-0.38, 1.6, 0.012], [-0.24, 1.2, 0.012], [-0.14, 1.13, 0.02]], 0.004), 0, 0, 0, 'black').add(tube([[-0.42, 2.71, 0.01], [-0.2, 2.45, 0.012], [-0.05, 2.0, 0.012], [-0.12, 1.5, 0.012], [-0.05, 1.15, 0.02]], 0.004), 0, 0, 0, 'black');
  // The mat in front of the washroom, and a pair of slippers
  b.item(2.4, 2.56).box(0, 0.008, 0, 0.8, 0.014, 0.42, 'rubber');
  for (const x of [1.35, 1.5]) b.item(x, 2.62, 12).box(0, 0.01, 0, 0.09, 0.02, 0.25, 'shelfWood').box(0, 0.03, 0.05, 0.1, 0.03, 0.08, 'darkWood');
  wallPlate(b, 1.62, 1.13, 2.3, 0);
  // Square frames on the ceiling next to the stairs
  for (const [x, z] of [[9.4, 12.4], [9.2, 14]] as const) {
    const frame = b.item(x, z);
    for (const s of [-1, 1]) frame.box(0, 3.37, s * 0.25, 0.54, 0.03, 0.04, 'white').box(s * 0.25, 3.37, 0, 0.04, 0.03, 0.46, 'white');
  }
  // The glass cabin in the corner. The locked door of the store room is inside it.
  // The glass beside the wall of the private office slides open. Its rail goes over the opening.
  glassWall(b, 'x', 6.6, 7.3, 9.76, 2.3, 2);
  b.item(10.33, 6.6).box(0, 2.24, 0, 1.14, 0.06, 0.07, 'bronze').box(0, 2.24, 0.06, 1.14, 0.06, 0.05, 'bronze').box(0, 0, 0.03, 1.14, 0.012, 0.13, 'bronze');
  glassWall(b, 'z', 7.3, 4.1, 6.6, 2.3);
  board(b, 9.8, 2.76, 4.1, 0, 0.95, 0.33, 'calligraphy');
  desk(b, 8.05, 6.2, 0, 1.3, 0.62).box(0.3, 0.75, 0, 0.16, 0.03, 0.1, 'red');
  officeChair(b, 8.15, 5.6, 8);
  for (const [x, z, turn] of [[10.05, 4.36, 10], [10.5, 4.36, -15]] as const) {
    b.item(x, z, turn).rod(0, 0, 0, 0.18, 0.04, 'black', 0.16, 20).rod(0, 0.04, 0, 0.016, 1, 'black').add(new THREE.TorusGeometry(0.23, 0.012, 6, 28), 0, 1.15, 0.06, 'black').add(new THREE.TorusGeometry(0.13, 0.006, 5, 24), 0, 1.15, 0.08, 'black').add(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 14), 0, 1.15, 0, 'black', HALF).add(new THREE.CylinderGeometry(0.17, 0.17, 0.012, 3), 0, 1.15, 0.05, 'darkSteel', HALF).solid(0.34, 1.3, 0.34);
  }
  fan(b, 3, 6.6);
  fan(b, 7.8, 6.6);

  // Kitchen
  const k = b.item(-3.58, 0.3, -90).box(0, 0.82, 0, 3, 0.05, 0.62, 'granite').solid(3, 0.87, 0.62);
  for (const x of [-1.42, 0, 1.42]) k.box(x, 0, -0.02, 0.1, 0.82, 0.55, 'concrete');
  k.add(new THREE.CylinderGeometry(0.2, 0.2, 0.012, 24).scale(1.3, 1, 0.9), 0.1, 0.873, 0.02, 'steel').rod(0.1, 0.87, -0.22, 0.015, 0.22, 'steel').box(0.1, 1.08, -0.13, 0.025, 0.025, 0.18, 'steel');
  for (let i = 0; i < 7; i++) k.add(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 18), -1.25 + i * 0.075, 1.16, 0, 'ceramic', 0, 0, HALF - 0.12);
  for (const y of [0.9, 1.04]) k.box(-1.02, y, 0, 0.62, 0.012, 0.26, 'steel');
  for (const x of [-1.32, -0.72]) k.box(x, 0.87, 0, 0.015, 0.36, 0.26, 'steel');
  for (let i = 0; i < 4; i++) k.rod(-1.2 + i * 0.13, 0.915, 0.02, 0.035, 0.08, i % 2 ? 'softBlack' : 'darkWood');
  k.box(1.1, 0.87, 0, 0.56, 0.33, 0.4, 'white').box(1.05, 0.9, 0.205, 0.42, 0.24, 0.01, 'screen').rod(0.6, 0.87, -0.1, 0.05, 0.13, 'glassFrost').rod(0.75, 0.87, -0.05, 0.04, 0.1, 'red');
  k.rod(-1, 0, 0, 0.14, 0.3, 'navyChair', 0.17).rod(-0.65, 0, 0.05, 0.13, 0.28, 'tableBlue', 0.16).ball(-1.2, 0.16, 0, 0.16, 'red');
  const w = b.item(-1.16, 2.66, 180).box(0, 0, 0, 0.36, 1.0, 0.38, 'black').box(0, 0.62, 0.195, 0.26, 0.2, 0.01, 'softBlack');
  w.rod(0, 1.0, 0, 0.08, 0.08, 'water', 0.14, 20).rod(0, 1.08, 0, 0.145, 0.32, 'water', 0.145, 24).solid(0.36, 1.4, 0.38);
  for (const y of [1.14, 1.24, 1.34]) w.add(new THREE.TorusGeometry(0.146, 0.008, 6, 24), 0, y, 0, 'water', HALF);
  foldingChair(b, -1.68, 2.6, 180);
  const cab = b.item(-0.9, -0.92, 0).box(0, 0.7, 0, 1, 0.03, 0.48, 'shelfWood').box(-0.48, 0, 0, 0.03, 0.7, 0.46, 'shelfWood').box(0.29, 0, 0, 0.4, 0.7, 0.46, 'shelfWood');
  cab.box(0.29, 0.06, 0.235, 0.34, 0.42, 0.012, 'pine').box(0.29, 0.52, 0.235, 0.34, 0.12, 0.012, 'pine').box(-0.2, 0.3, 0, 0.55, 0.02, 0.44, 'shelfWood').box(0.2, 0.73, 0, 0.42, 0.3, 0.36, 'carton').box(-0.25, 0.73, 0.02, 0.36, 0.14, 0.4, 'towel').solid(1, 1, 0.48);

  // Boys' room. West wall: long desk, cupboard. North: desk. South: air conditioner, and a window around the corner.
  // East: the green window to the main hall, the door, and a table with three chairs left of the door.
  const long = desk(b, -3.53, 6.65, -90, 4.5, 0.62);
  long.box(-0.55, 0.75, -0.15, 0.2, 0.26, 0.02, 'black', -0.2).box(0.9, 0.75, -0.1, 0.02, 0.2, 0.15, 'black').rod(0.45, 0.75, -0.1, 0.035, 0.13, 'steel').box(1.1, 0.75, 0.08, 0.3, 0.05, 0.22, 'yellow');
  for (let i = 0; i < 6; i++) long.add(new THREE.CylinderGeometry(0.003, 0.004, 0.55, 4), 0.45 + (i - 2.5) * 0.014, 1.1, -0.1, 'shelfWood', 0, 0, (2.5 - i) * 0.04);
  // The table goes on to the window in the corner.
  desk(b, -3.53, 9.93, -90, 2.03, 0.62);
  for (const [z, light] of [[10.35, 0], [9.4, 0], [8.4, 0], [7.35, 0], [6.1, 1], [5.05, 1]] as const) officeChair(b, -2.88, z, 90 + (z * 37) % 24 - 12, !!light);
  b.item(-3.62, 3.62, -90).box(0, 0, 0, 0.9, 1.95, 0.48, 'white').box(0, 0.05, 0.243, 0.012, 1.85, 0.004, 'darkSteel').box(-0.06, 0.95, 0.25, 0.015, 0.16, 0.02, 'steel').box(0.06, 0.95, 0.25, 0.015, 0.16, 0.02, 'steel').box(0, 1.95, 0, 0.92, 0.03, 0.5, 'darkSteel').solid(0.9, 1.95, 0.48);
  desk(b, -2.3, 3.42, 0, 1.4, 0.6);
  officeChair(b, -2.3, 4, 180, true);
  const side2 = desk(b, -0.43, 9.99, 90, 2.04, 0.65);
  side2.rod(-0.2, 0.75, -0.2, 0.04, 0.24, 'green').rod(-0.2, 0.99, -0.2, 0.042, 0.03, 'red').box(0.6, 0.75, 0, 0.26, 0.004, 0.2, 'black');
  side2.box(-0.58, 0.75, 0, 0.34, 0.02, 0.26, 'black').box(-0.58, 0.85, 0, 0.34, 0.02, 0.26, 'black').box(-0.58, 0.87, 0, 0.3, 0.03, 0.22, 'yellow').box(-0.74, 0.75, 0, 0.012, 0.18, 0.26, 'black').box(-0.42, 0.75, 0, 0.012, 0.18, 0.26, 'black');
  officeChair(b, -1.12, 9.3, -84);
  officeChair(b, -1.14, 9.98, -97);
  officeChair(b, -1.12, 10.65, -100, true);
  blinds(b, -3.87, 10.35, -90, 1.3, 0.45, 2.45, 'curtain');
  blinds(b, -3.42, 10.97, 180, 0.9, 0.45, 2.45, 'curtain');
  airConditioner(b, -2.0, 11.05, 180);
  board(b, -3.9, 1.75, 8.3, -90, 0.36, 0.39, 'poster-future');
  fan(b, -1.9, 7);

  // Girls' room. South wall: bookshelf, blue chair, window desk. West: washroom door and a desk.
  // North: door next to the boys' room, and a desk. East: poster, and the door under the stairs.
  desk(b, 2.9, 14.45, 180, 1.9, 0.7).rod(0.15, 0.75, 0, 0.03, 0.12, 'glassFrost');
  officeChair(b, 3.4, 13.75, 6);
  officeChair(b, 2.7, 13.75, -6);
  blueChair(b, 1.68, 14.05, -30);
  blinds(b, 2.9, 14.83, 180, 2.1, 0.2, 2.55);
  airConditioner(b, 2.8, 14.9, 180);
  const shelf = b.item(0.75, 14.7, 180);
  for (const x of [-0.5, 0, 0.5]) shelf.box(x, 0, 0, 0.025, 2, 0.32, 'shelfWood');
  for (let i = 0; i <= 5; i++) shelf.box(0, i * 0.395, 0, 1.02, 0.025, 0.32, 'shelfWood');
  shelf.box(0, 0, -0.155, 1, 2, 0.01, 'shelfWood').box(-0.27, 0.42, 0, 0.35, 0.2, 0.24, 'softBlack').box(0.25, 0.82, 0, 0.3, 0.12, 0.22, 'navyChair').box(-0.23, 1.21, 0, 0.4, 0.06, 0.24, 'yellow').box(0.23, 1.6, 0, 0.26, 0.16, 0.2, 'carton').solid(1.02, 2, 0.32);
  desk(b, 0.47, 10.74, -90, 1.35, 0.68).rod(0.4, 0.75, -0.05, 0.045, 0.1, 'darkSteel').box(0.35, 0, 0, 0.3, 0.32, 0.4, 'towel');
  officeChair(b, 1.15, 11.05, 75);
  desk(b, 3.9, 9.78, 0, 1.5, 0.7);
  officeChair(b, 3.55, 10.47, 174);
  officeChair(b, 4.25, 10.5, 186);
  board(b, 4.9, 1.9, 12.3, 90, 0.42, 0.46, 'poster-learn', 'white');
  ([[4.22, 1.95, 'red'], [4.37, 1.68, 'white'], [4.52, 1.42, 'orange'], [1.62, 1.95, 'white'], [1.5, 1.62, 'yellow'], [1.45, 2.25, 'red']] as const).forEach(([x, y, m]) => smallPoster(b, x, y, 14.9, 180, m));
  smallPoster(b, 3.9, 1.95, 9.4, 0, 'yellow');
  fan(b, 2.5, 12);

  // Meeting room. Two long tables in one line.
  const meeting = b.item(7.3, 1.9).box(-1.1, 0.7, 0, 2.19, 0.06, 1.2, 'tableWood').box(1.1, 0.7, 0, 2.19, 0.06, 1.2, 'tableWood').solid(4.4, 0.76, 1.2);
  for (const x of [-1.9, 0, 1.9]) meeting.box(x, 0, 0, 0.09, 0.7, 0.9, 'black');
  meeting.box(0.6, 0.76, 0.1, 0.07, 0.03, 0.07, 'white').box(0.9, 0.76, -0.2, 0.3, 0.012, 0.21, 'green');
  for (const x of [5.6, 6.45, 7.3, 8.15, 9]) {
    officeChair(b, x, 0.98, (x * 53) % 16 - 8);
    officeChair(b, x, 2.82, 180 + ((x * 31) % 16) - 8);
  }
  blinds(b, 6.4, 0.17, 0, 2.1, 0.4, 2.6, 'blind');
  board(b, 10.9, 1.75, 1.9, 90, 1.45, 1.32, 'poster-believe', 'white');
  fan(b, 7, 2);

  // Private office
  const boss = desk(b, 14.8, 11.1, -90, 1.7, 0.8, 'darkWood');
  boss.box(0.1, 0.75, -0.12, 0.34, 0.018, 0.24, 'softBlack').box(0.1, 0.76, 0.0, 0.34, 0.22, 0.012, 'screen', -0.25).box(-0.4, 0.75, 0.1, 0.21, 0.004, 0.3, 'white').rod(0.6, 0.75, 0.05, 0.07, 0.09, 'ceramic', 0.1);
  officeChair(b, 15.6, 11.1, 90, true);
  officeChair(b, 13.85, 11.5, -80);
  officeChair(b, 14.35, 9.25, 10);
  // Two sofas that meet at the corner, with a small table in the corner itself
  sofa(b, 11.52, 10.37, -90, 1.65);
  sofa(b, 12.87, 9.12, 0, 1.9);
  b.item(11.5, 9.12).box(0, 0.4, 0, 0.72, 0.04, 0.72, 'darkWood').box(0, 0, 0, 0.6, 0.4, 0.6, 'black').box(0, 0.44, 0, 0.42, 0.1, 0.2, 'green').solid(0.76, 0.5, 0.76);
  const low = b.item(12.95, 10.3).box(0, 0.36, 0, 1.1, 0.045, 0.55, 'darkWood').box(0, 0.12, 0, 1, 0.03, 0.48, 'darkWood').rod(0.2, 0.405, 0, 0.035, 0.1, 'orange').rod(-0.2, 0.405, 0.05, 0.08, 0.02, 'ceramic').solid(1.1, 0.4, 0.55);
  for (const x of [-0.52, 0.52]) low.box(x, 0, 0, 0.04, 0.36, 0.5, 'black');
  b.item(15.85, 9.38, 90).box(0, 0, 0, 1.15, 1.8, 0.45, 'black').box(0.28, 0.75, 0.228, 0.55, 1, 0.01, 'darkWood').box(-0.29, 0.75, 0.226, 0.52, 1, 0.006, 'softBlack').box(-0.29, 1.2, 0.2, 0.52, 0.02, 0.06, 'black').box(0, 0.06, 0.228, 1.1, 0.4, 0.01, 'darkWood').box(0, 0.5, 0.228, 1.1, 0.2, 0.01, 'darkWood').solid(1.15, 1.8, 0.45);
  blinds(b, 13.7, 12.83, 180, 2.2, 0.15, 2.5);
  board(b, 16.1, 1.95, 11.1, 90, 0.4, 0.56, 'portrait-1');
  board(b, 12.9, 1.95, 8.7, 0, 0.42, 0.56, 'portrait-2');
  b.item(11.12, 10.3, -90).add(new THREE.TorusGeometry(0.15, 0.02, 8, 28), 0, 2, 0.02, 'black').add(new THREE.CylinderGeometry(0.15, 0.15, 0.01, 28), 0, 2, 0.01, 'white', HALF).box(0, 2, 0.02, 0.012, 0.1, 0.005, 'black').box(0.035, 1.995, 0.02, 0.08, 0.012, 0.005, 'black');

  // Washroom 1. The door is on the south wall, with the sink next to it.
  sink(b, 1.35, 2.08, 180, 'ceramic');
  board(b, 1.35, 1.5, 2.1, 180, 0.5, 0.62, 'glassFrost', 'steel');
  b.structure({ x0: 0.9, x1: 1.55, z0: -0.05, z1: 0.8, y0: 0, y1: 0.08 }, 'tileGreyLight');
  b.structure({ x0: 1.55, x1: 2.9, z0: -0.05, z1: 0.8, y0: 0, y1: 0.18 }, 'tileGreyLight');
  squatToilet(b, 2.2, 0.38, 0.18, 0);
  // Water heater in the corner: the photo of the real one is on its front half.
  const heater = b.item(1.16, 0.33, -50).rod(0, 1.84, 0, 0.21, 0.66, 'black', 0.21, 28).rod(0, 1.79, 0, 0.12, 0.06, 'softBlack', 0.17, 20).rod(0, 2.5, 0, 0.215, 0.03, 'softBlack', 0.19, 28);
  const front = new THREE.CylinderGeometry(0.213, 0.213, 0.64, 24, 1, true, -HALF, Math.PI);
  const uv = front.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setX(i, (Math.sin((uv.getX(i) - 0.5) * Math.PI) + 1) / 2);
  heater.add(front, 0, 2.17, 0, 'heater');
  heater.add(tube([[-0.08, 1.8, 0], [-0.08, 1.62, 0], [-0.1, 1.5, -0.08], [-0.12, 1.47, -0.18]], 0.012), 0, 0, 0, 'steel').add(tube([[0.08, 1.8, 0], [0.09, 1.66, 0.01], [0, 1.56, 0], [0.06, 1.48, -0.16]], 0.012), 0, 0, 0, 'steel').box(0.09, 1.7, 0.02, 0.02, 0.04, 0.03, 'red');
  b.item(1.16, 0.33).add(tube([[0, 1.8, 0], [0.05, 1.52, 0], [0.25, 1.45, -0.2], [0.5, 1.62, -0.37]], 0.006), 0, 0, 0, 'black');
  b.item(1.66, -0.05).box(0, 1.6, 0.004, 0.08, 0.08, 0.008, 'softBlack');
  // The covered pipe in the corner, and the plastic bag in the small window
  b.item(0.96, 0.01).box(0, 0.08, 0, 0.12, 2.02, 0.12, 'tileGreyLight').rod(0, 2.1, 0, 0.05, 0.5, 'white').box(0.062, 0.08, 0.062, 0.008, 2.02, 0.008, 'steel');
  b.item(1.78, -0.11, 0, 2.12).ball(0, 0.05, 0, 0.09, 'glassFrost', 0.6, 0.8).ball(0.12, 0.03, 0.01, 0.06, 'glassFrost', 0.6);
  // Steel edges on the two steps
  b.item(1.225, 0.802).box(0, 0.074, 0, 0.65, 0.01, 0.01, 'steel');
  b.item(2.225, 0.802).box(0, 0.174, 0, 1.35, 0.01, 0.01, 'steel').box(-0.675, 0.174, -0.425, 0.01, 0.01, 0.85, 'steel');
  // Behind the toilet: a white pipe and the brush
  b.item(2.12, 0.02, 0, 0.18).rod(0, 0, 0, 0.032, 0.28, 'white').rod(0, 0.281, 0, 0.026, 0.001, 'softBlack');
  b.item(2.72, 0.09, 0, 0.18).ball(0, 0.06, 0, 0.055, 'tableBlue').ball(0, 0.1, 0, 0.05, 'green').add(new THREE.CylinderGeometry(0.009, 0.009, 0.46, 7), 0.03, 0.32, -0.02, 'lime', -0.1, 0, -0.14);
  // Tap with the hand shower
  const tap = b.item(2.9, 0.7, 90).box(0, 0.6, 0.05, 0.16, 0.035, 0.035, 'steel').box(-0.07, 0.585, 0.09, 0.025, 0.025, 0.08, 'steel');
  for (const x of [-0.05, 0.06]) tap.rod(x, 0.63, 0.05, 0.022, 0.045, 'steel', 0.026);
  tap.add(tube([[0, 0.6, 0.06], [0, 0.42, 0.07], [0.1, 0.36, 0.08], [0.2, 0.5, 0.08], [0.24, 0.9, 0.07]], 0.011), 0, 0, 0, 'whiteWall').rod(0.245, 0.9, 0.07, 0.013, 0.26, 'steel').add(new THREE.CylinderGeometry(0.025, 0.025, 0.09, 12), 0.245, 1.17, 0.045, 'steel', HALF);
  // The low wooden stool with the water pot
  const stool = b.item(2.66, 1.05, 90).box(0, 0.15, 0, 0.36, 0.035, 0.24, 'darkWood');
  for (const x of [-0.14, 0.14]) stool.box(x, 0, 0, 0.04, 0.15, 0.2, 'darkWood');
  stool.add(new THREE.CylinderGeometry(0.105, 0.075, 0.09, 8), 0, 0.23, 0, 'clay').add(new THREE.CylinderGeometry(0.065, 0.105, 0.07, 8), 0, 0.31, 0, 'clay').add(new THREE.TorusGeometry(0.062, 0.01, 6, 16), 0, 0.35, 0, 'clay', HALF).add(new THREE.CylinderGeometry(0.013, 0.022, 0.17, 7), -0.12, 0.31, 0, 'clay', 0, 0, 0.6).add(new THREE.TorusGeometry(0.055, 0.009, 6, 14, Math.PI), 0.09, 0.28, 0, 'clay', 0, 0, -HALF);
  // Towel rail and hook beside the door
  const rail = b.item(2.9, 1.57, 90).box(0, 1.72, 0.07, 0.56, 0.028, 0.012, 'steel');
  for (const x of [-0.25, 0.25]) rail.add(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 16), x, 1.734, 0.006, 'steel', HALF).add(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 10), x, 1.734, 0.035, 'steel', HALF);
  b.item(2.9, 1.98, 90).box(0, 1.69, 0.005, 0.05, 0.035, 0.008, 'steel').add(new THREE.TorusGeometry(0.022, 0.006, 6, 12, Math.PI), 0, 1.68, 0.03, 'steel', 0, 0, Math.PI);
  b.item(0.98, 1.05, -90).box(0, 0, 0, 0.36, 0.05, 0.04, 'green').add(new THREE.CylinderGeometry(0.012, 0.012, 1.2, 8), 0, 0.63, 0, 'green', 0, 0, 0.1);
  b.item(1.32, 0.3, 0, 0.08).rod(0, 0, 0, 0.07, 0.14, 'ceramic');

  // Washroom 2
  sink(b, -0.75, 13.03, 180, 'pink');
  board(b, -0.75, 1.5, 13.05, 180, 0.62, 0.7, 'glassFrost', 'steel');
  // One towel, on the wall between the door and the mirror
  b.item(-0.1, 12.73, 90).box(0, 1.52, 0.07, 0.56, 0.02, 0.02, 'steel').box(-0.27, 1.5, 0.035, 0.03, 0.05, 0.07, 'steel').box(0.27, 1.5, 0.035, 0.03, 0.05, 0.07, 'steel').box(0, 0.92, 0.09, 0.4, 0.62, 0.012, 'towel').box(0, 1, 0.052, 0.4, 0.54, 0.012, 'towel').box(0, 1.53, 0.071, 0.4, 0.016, 0.05, 'towel');
  b.structure({ x0: -2.7, x1: -1.85, z0: 11.25, z1: 13.05, y0: 0, y1: 0.16 }, 'tileFloral');
  squatToilet(b, -2.28, 12.1, 0.16, -90);
  b.item(-2.45, 12.8, 0, 0.16).ball(0, 0.12, 0, 0.11, 'red').rod(0, 0.2, 0, 0.03, 0.1, 'red');

  // Upper floor
  b.item(6.6, 7.1, 0, 3.6).box(0, 1.25, 0.09, 0.42, 0.62, 0.17, 'darkSteel').box(0, 1.62, 0.18, 0.16, 0.1, 0.01, 'steel').box(0, 1.35, 0.18, 0.3, 0.09, 0.005, 'yellow').add(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), -0.1, 1.02, 0.06, 'red').add(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 6), 0.05, 0.97, 0.06, 'black');
  b.item(9.3, 8.0, 0, 3.6).rod(0, 0, 0, 0.13, 0.24, 'red', 0.17).ball(0, 0.27, 0, 0.13, 'softBlack', 0.6).solid(0.34, 0.4, 0.34);
}

/** The pattern on the floor of the main hall. It follows the walls, also the slanted ones. */
function hallBand(b: Builder): void {
  const walls: [number, number][] = [[0, 4.6], [-0.8, 3], [0.622, 2.2], [2.9, 2.2], [3.8, 4], [11, 4], [11, 9.3], [0, 9.3]];
  const [end, hall] = ['main-hall-end', 'main-hall'].map((id) => rooms.find((r) => r.id === id)!);
  const way = walls.map((p, i) => {
    const q = walls[(i + 1) % walls.length]!;
    const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [(q[0] - p[0]) / length, (q[1] - p[1]) / length] as const;
  });
  // Where the lines beside two walls meet
  const corner = (i: number, inset: number): [number, number] => {
    const [a, c] = [way[(i + walls.length - 1) % walls.length]!, way[i % walls.length]!];
    const k = inset / (1 + a[0] * c[0] + a[1] * c[1]);
    const p = walls[i % walls.length]!;
    return [p[0] - (a[1] + c[1]) * k, p[1] + (a[0] + c[0]) * k];
  };
  const [near, far] = [0.38, 0.54];
  walls.forEach((_, i) => {
    const [a, c, d, e] = [corner(i, near), corner(i + 1, near), corner(i + 1, far), corner(i, far)];
    const along = (p: [number, number]) => p[0] * way[i]![0] + p[1] * way[i]![1];
    const steps = Math.ceil((along(c) - along(a)) / 0.5);
    const mix = (p: [number, number], q: [number, number], t: number): [number, number] => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let s = 0; s < steps; s++) {
      const [t0, t1] = [s / steps, (s + 1) / steps];
      const points = [mix(e, d, t0), mix(e, d, t1), mix(a, c, t1), mix(a, c, t0)];
      const middle = (points[0]![1] + points[2]![1]) / 2;
      b.quad(points.map(([x, z]) => [x, 0.012, z]), [0, 1, 0], 'band', middle > 4 ? hall : end, points.map((p, n) => [along(p) / (far - near), n < 2 ? 1 : 0]));
    }
  });
}

function floorBands(b: Builder): void {
  hallBand(b);
  for (const r of rooms) {
    if (!r.band || r.id.startsWith('main-hall')) continue;
    const width = r.band === 'band' ? 0.16 : 0.1;
    const inset = 0.38;
    const y = r.y + 0.004;
    const strip = (x0: number, z0: number, x1: number, z1: number) => {
      const alongX = x1 - x0 > z1 - z0;
      const steps = Math.ceil(Math.max(x1 - x0, z1 - z0) / 0.5);
      for (let i = 0; i < steps; i++) {
        const [a, c] = [i / steps, (i + 1) / steps];
        const q = alongX ? [x0 + (x1 - x0) * a, z0, x0 + (x1 - x0) * c, z1] : [x0, z0 + (z1 - z0) * a, x1, z0 + (z1 - z0) * c];
        const [qx0, qz0, qx1, qz1] = q as [number, number, number, number];
        // Not over the stairs hole of the upper floor
        if (r.id === 'upper-floor' && qx0 < 7.6 && qz1 > 10.9) continue;
        const uv = (px: number, pz: number) => (alongX ? [px / width, (pz - z0) / width] : [pz / width, (px - x0) / width]);
        b.quad([[qx0, y, qz1], [qx1, y, qz1], [qx1, y, qz0], [qx0, y, qz0]], [0, 1, 0], r.band!, r, [uv(qx0, qz1), uv(qx1, qz1), uv(qx1, qz0), uv(qx0, qz0)]);
      }
    };
    const [x0, z0, x1, z1] = [r.x0 + inset, r.z0 + inset, r.x1 - inset, r.z1 - inset];
    strip(x0, z0, x1, z0 + width);
    strip(x0, z1 - width, x1, z1);
    strip(x0, z0 + width, x0 + width, z1 - width);
    strip(x1 - width, z0 + width, x1, z1 - width);
  }
}

function outside(b: Builder): void {
  const G = -0.15;
  const ground = (x0: number, x1: number, z0: number, z1: number, mat: Mat, y = G) => b.structure({ x0, x1, z0, z1, y0: y - 0.3, y1: y }, mat);
  // Yard, garden and street
  ground(-6.6, -0.1, -1.5, 15.1, 'paverRed');
  ground(-4.7, 7.4, 15.1, 16.4, 'paver');
  // The path from the exit gate, along the last wall
  ground(-6.6, -6.3, 15.1, 20.1, 'paverRed');
  ground(-6.3, -5, 15.1, 20.1, 'paver');
  ground(-5, -4.7, 15.1, 20.1, 'paverRed');
  ground(7.4, 11.1, 15.1, 20.1, 'paver');
  ground(11.1, 16.3, 13.1, 20.1, 'crazy');
  ground(-4.7, 6.9, 16.4, 19.5, 'grass');
  ground(6.9, 7.4, 16.4, 19.5, 'paverRed');
  ground(-4.7, 7.4, 19.5, 20.1, 'soil');
  ground(-12, 26, 20.1, 22.6, 'soil', STREET);
  ground(-12, 26, 22.6, 29, 'street', STREET);
  // Steps to the small gate. The lower ones are a little wider.
  for (let i = 0; i < 5; i++) {
    const z = i ? 20.7 + (i - 1) * 0.42 : 20.1;
    b.structure({ x0: 7.45 - i * 0.12, x1: 8.95, z0: z, z1: i ? z + 0.42 : 20.7, y0: STREET - 0.3, y1: G - i * 0.13 }, (_x, _y, _z, side) => (side === 'up' ? 'hexPaver' : 'concrete'));
  }
  // Slope to the large gate, with a line of red bricks next to the steps
  slope(b, 8.95, 9.25, G, 'paverRed');
  slope(b, 9.25, 13.85, G, 'paver');
  // Slope to the exit gate at the last wall
  slope(b, -6.6, -4.7, G, 'concrete');
  ground(-40, 60, -40, -1.5, 'soil', STREET - 0.4);
  ground(-40, 60, 29, 70, 'soil', STREET - 0.4);
  ground(-40, -12, -1.5, 29, 'soil', STREET - 0.4);
  ground(26, 60, -1.5, 29, 'soil', STREET - 0.4);

  const wall = (x0: number, x1: number, z0: number, z1: number, h: number, mat: Mat, y = STREET - 0.5) => b.structure({ x0, x1, z0, z1, y0: y, y1: h }, mat);
  // Walls around the plot, and the gate posts
  wall(-6.8, -6.6, -1.7, 20.3, 2.9, 'brick');
  wall(-6.6, -4.1, -1.5, -1.3, 2.2, 'brickPale');
  wall(16.2, 16.4, 13.1, 20.3, 3.2, 'plaster');
  wall(-4.7, 7.2, 20.1, 20.3, 2.1, 'plasterCream');
  // Posts and beam of the exit gate
  wall(-6.62, -6.1, 20, 20.4, 2.5, 'plaster');
  wall(-5, -4.6, 20, 20.4, 2.5, 'plaster');
  wall(-6.68, -4.52, 19.94, 20.46, 2.65, 'concrete', 2.5);
  for (const x of [7.4, 9.23, 13.57]) {
    wall(x - 0.23, x + 0.23, 19.98, 20.42, 2.45, 'plaster');
    wall(x - 0.3, x + 0.3, 19.9, 20.5, 2.55, 'concrete', 2.45);
  }
  wall(13.8, 16.4, 20.1, 20.3, 2.3, 'plaster');
  for (const [x, w] of [[8.2, 1.1], [11.5, 3.6]] as const) {
    const top = b.item(x, 20.2, 0, G).box(0, 2.24, 0, w, 0.07, 0.05, 'doorGreen');
    const count = Math.round(w / 0.16);
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) / count) * 2 - 1;
      const r = 0.08 + 0.12 * (1 - u * u);
      top.add(new THREE.TorusGeometry(r, 0.014, 5, 14, Math.PI), (u * w) / 2, 2.31, 0, 'copper').add(new THREE.CylinderGeometry(r * 0.45, r * 0.45, 0.012, 12), (u * w) / 2, 2.31 + r * 0.5, 0, 'copper', HALF);
    }
  }

  // Porch roof on concrete posts, over the gym
  b.structure({ x0: 7.6, x1: 16.3, z0: 15.1, z1: 19.2, y0: 3.2, y1: 3.4 }, 'concrete');
  for (const [x, z] of [[7.8, 16.6], [7.8, 19], [11, 16.6], [11, 19]] as const) wall(x - 0.1, x + 0.1, z - 0.1, z + 0.1, 3.2, 'concrete');
  const bench = b.item(13.4, 14.7, 0, G).box(0, 0.42, 0.1, 0.27, 0.07, 1.05, 'black').box(0, 0.4, 0.1, 0.29, 0.03, 1.07, 'red').box(0, 0.45, -0.62, 0.27, 0.07, 0.75, 'black', -0.75).solid(0.9, 1, 1.7, 0, -0.1);
  for (const x of [-0.42, 0.42]) bench.box(x, 0, -0.75, 0.05, 1.25, 0.05, 'darkSteel').box(x, 0, -0.75, 0.05, 0.05, 0.6, 'darkSteel').add(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), x * 1.75, 1.2, -0.72, 'black', 0, 0, HALF);
  bench.box(0, 0, 0.45, 0.05, 0.42, 0.05, 'darkSteel').add(new THREE.CylinderGeometry(0.014, 0.014, 1.8, 8), 0, 1.2, -0.72, 'steel', 0, 0, HALF);
  const bike = b.item(15.4, 14.8, 30, G).add(new THREE.CylinderGeometry(0.24, 0.24, 0.09, 24), 0, 0.42, 0.35, 'softBlack', 0, 0, HALF).box(0, 0.02, 0, 0.5, 0.05, 0.06, 'steel').box(0, 0.02, 0.1, 0.06, 0.05, 1.1, 'steel').box(0, 0, -0.2, 0.05, 0.8, 0.05, 'steel').box(0, 0.8, -0.2, 0.22, 0.07, 0.26, 'black').solid(0.6, 1.3, 1.2);
  for (const x of [-0.2, 0.2]) bike.box(x, 0.4, 0.4, 0.04, 1.25, 0.04, 'white', -0.12).box(x, 1.55, 0.3, 0.04, 0.2, 0.04, 'black');
  b.item(14.9, 13.1, 0, G).box(0, 2.75, 0.2, 0.8, 0.55, 0.28, 'white').add(new THREE.CylinderGeometry(0.21, 0.21, 0.01, 24), -0.12, 3.02, 0.345, 'darkSteel', HALF).box(0, 2.7, 0.2, 0.8, 0.04, 0.3, 'steel');
  for (const x of [12.45, 14.95]) b.item(x, 13.12, 0, G).box(0, 0.6, 0.03, 0.22, 2, 0.06, 'whiteWall').rod(0, 2.42, 0.1, 0.05, 0.05, 'green');
  b.item(13.7, 13.12, 0, G).box(0, 2.68, 0.06, 3.1, 0.12, 0.16, 'whiteWall');
  // White arch and mat at the front door
  b.item(9.2, 15.1, 0).box(0, 2.85, 0.35, 3.3, 0.35, 0.7, 'whiteWall').box(0, 0, 0.42, 0.75, 0.015, 0.4, 'rubber');
  b.item(10.55, 15.1, 0).box(0, 1.35, 0.01, 0.16, 0.1, 0.02, 'softBlack');

  // Garden
  for (let i = 0; i < 9; i++) bush(b, -4.2 + i * 1.3, 16.6, 0.22, i % 3 === 0 ? 2 : 0);
  for (let i = 0; i < 10; i++) bush(b, -4.2 + i * 1.12, 19.8, 0.17 + (i % 3) * 0.07, 3);
  bush(b, 6.5, 18.9, 0.42);
  bush(b, 2, 19.75, 0.5);
  // The water corner for the garden: a narrow step below the boys' room window, and two taps
  // above black tiles that start at the outer corner of the washroom
  b.structure({ x0: -4.1, x1: -2.9, z0: 11.25, z1: 11.67, y0: G - 0.3, y1: G + 0.15 }, (_x, _y, _z, side) => (side === 'up' ? 'paver' : 'concrete'));
  for (const z of [12.5, 12.93]) {
    const tap = b.item(-2.9, z, 90, G).add(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 16), 0, 0.85, 0.006, 'steel', HALF).add(new THREE.CylinderGeometry(0.014, 0.014, 0.13, 10), 0, 0.85, 0.065, 'steel', HALF);
    tap.rod(0, 0.77, 0.125, 0.012, 0.09, 'steel').rod(0, 0.86, 0.075, 0.009, 0.05, 'steel').box(0, 0.905, 0.075, 0.09, 0.016, 0.022, 'green');
  }
  b.item(-3.55, 11.46, 0, G + 0.15).rod(0, 0, 0, 0.13, 0.26, 'yellow', 0.16).solid(0.3, 0.3, 0.3);
  b.item(-3.1, 11.42, 0, G + 0.15).rod(0.08, 0, -0.08, 0.022, 0.2, 'white').ball(-0.12, 0.03, 0.05, 0.1, 'towel', 0.5, 0.8);
  // Small valves on the wall behind the bucket, and the red dustpan
  for (const [x, y] of [[-3.32, 0.62], [-3.36, 0.5], [-3.25, 0.45], [-3.12, 0.62], [-3.1, 0.51], [-3.02, 0.44]] as const) b.item(x, 11.25, 0, G).add(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 10), 0, y, 0.025, x < -3.2 ? 'red' : 'green', HALF);
  b.item(-3.1, 11.93, 60, G).box(0, 0, 0, 0.26, 0.02, 0.22, 'red').box(0, 0, -0.1, 0.24, 0.12, 0.015, 'red', -0.2).box(0, 0.12, -0.13, 0.03, 0.16, 0.02, 'red', -0.2);
  // Black tiles at the foot of the washroom wall
  b.item(-2.9, 12.7, 90, G).box(0, 0, 0.012, 1.1, 0.46, 0.024, 'tileFloral').box(0, 0, 0.37, 1.1, 0.012, 0.74, 'tileFloral').box(-0.55, 0, 0.37, 0.05, 0.06, 0.74, 'doorBlack');
  // The small washroom window on the garden side
  b.item(-1.7, 13.25, 0, 0).box(0, 1.75, 0.02, 0.62, 0.72, 0.05, 'doorBlack').box(0, 1.82, 0.046, 0.48, 0.58, 0.006, 'darkSteel');
  b.item(-3.95, 12.25, 0, G).add(tube([[0.3, 0.03, 0.1], [0.45, 0.03, 0.25], [0.6, 0.03, 0.3], [0.8, 0.03, 0.4]], 0.018), 0, 0, 0, 'white').add(new THREE.TorusGeometry(0.33, 0.018, 8, 36), 0, 0.025, 0, 'white', HALF).add(new THREE.TorusGeometry(0.27, 0.018, 8, 36), 0.06, 0.05, 0.02, 'pink', HALF);

  // Street
  tree(b, 14.9, 21.9, 5, 1.7);
  tree(b, 5.2, 21.7, 4.6, 1.6);
  tree(b, 1, 21.8, 5, 1.7);
  tree(b, -3.5, 21.6, 5.4, 1.9);
  tree(b, 20, 21.8, 5.6, 2);
  motorcycle(b, 5.4, 23.1, 8);
  const machine = b.item(16.2, 23.4, 4, STREET).box(0, 0.32, 0, 1.9, 0.16, 0.4, 'red').add(new THREE.CylinderGeometry(0.17, 0.17, 1.8, 14), 0, 0.2, 0.22, 'darkSteel', 0, 0, HALF).box(0, 0.45, 0, 0.35, 0.34, 0.35, 'darkSteel').box(0, 0.75, 0, 0.1, 0.28, 0.08, 'red').solid(2, 0.8, 0.8);
  for (const x of [-0.95, 0.95]) machine.box(x, 0.05, 0.08, 0.04, 0.42, 0.62, 'red');
  const pole = b.item(6.6, 21.4, 0, STREET).rod(0, 0, 0, 0.13, 7.5, 'concrete', 0.09).solid(0.26, 3, 0.26);
  pole.box(0, 6.9, 0, 1.5, 0.08, 0.08, 'darkSteel');
  for (const x of [-0.65, 0, 0.65]) b.item(6.6 + x, 21.4, 0, G).add(new THREE.CylinderGeometry(0.012, 0.012, 60, 5), 0, 7.02, 0, 'black', 0, 0, HALF);

  // Neighbours: simple blocks, not copies of real homes
  wall(-12, 26, 29, 29.25, 2.6, 'brick');
  wall(-12.2, -6.8, 20.1, 20.3, 2.4, 'brick');
  wall(16.4, 26, 20.1, 20.3, 2.4, 'plaster');
  wall(-12.2, -12, 20.1, 29.2, 2.6, 'brick');
  wall(26, 26.2, 20.1, 29.2, 2.6, 'brick');
  wall(-7, 20, -1.7, -1.5, 3, 'brickPale');
  wall(-16, -7.6, 3, 18, 5.6, 'plaster');
  wall(17.4, 28, 2, 18, 5.4, 'brick');
  wall(-8, 6, -14, -6, 4.8, 'plasterCream');
  wall(9, 24, -16, -7, 5.2, 'brick');
  wall(-9, 4, 32, 42, 5.4, 'plasterCream');
  wall(8, 24, 33, 44, 6, 'brick');
  for (const [x, z, h] of [[-7, -3.5, 7], [7.5, -4.5, 8.5], [22, -4, 8], [-14, 26, 7], [6, 31, 7.5], [29, 24, 8], [-20, 10, 9], [32, 8, 9]] as const) tree(b, x, z, h, h * 0.36, STREET - 0.4);

  // Terrace and roof
  for (const x of [2, 4.6]) solarPanel(b, x, 2, 3.6, 0, 2.2, 2, 1.1);
  solarPanel(b, 13.4, 2.3, 3.6, 0, 2.2, 2, 0.35);
  solarPanel(b, 3.5, 11, 7.2, 0, 3.2, 2, 1.2);
  solarPanel(b, 13.8, 12.6, 7.2, 0, 2.6, 2, 0.35);
  b.item(1.3, 13.6, 0, 7.2).box(0, 0, 0, 1.3, 0.35, 1.3, 'brick').rod(0, 0.35, 0, 0.55, 1.2, 'steel', 0.55, 28).ball(0, 1.55, 0, 0.55, 'steel', 0.35).solid(1.3, 1.9, 1.3);
  for (const [x, y] of [[2.5, 3.6], [13.7, 3.6]] as const) b.item(x, 15.1, 0, y).box(0, 0.5, 0.18, 2.3, 0.12, 0.4, 'whiteWall').box(0, 2.5, 0.15, 2.3, 0.12, 0.36, 'whiteWall');
}

function lamps(b: Builder): void {
  for (const r of rooms) {
    for (const [x, z] of r.lights) b.item(x, z, 0, r.y).rod(0, r.h - 0.035, 0, 0.11, 0.03, 'lamp', 0.11, 20);
    if (r.wall !== 'paint' || r.x1 - r.x0 < 4) continue;
    // The raised edge of the ceiling
    const [w, d] = [r.x1 - r.x0 - 0.2, r.z1 - r.z0 - 0.2];
    const c = b.item((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, 0, r.y);
    for (const s of [-1, 1]) c.add(new THREE.BoxGeometry(w, 0.09, 0.4, 12), 0, r.h - 0.045, s * (d / 2 - 0.2), 'ceiling').add(new THREE.BoxGeometry(0.4, 0.09, d - 0.8, 1, 1, 12), s * (w / 2 - 0.2), r.h - 0.045, 0, 'ceiling');
  }
}

export function furnish(b: Builder): void {
  insideRooms(b);
  floorBands(b);
  outside(b);
  lamps(b);
}
