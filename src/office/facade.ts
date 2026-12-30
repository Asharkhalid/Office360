import * as THREE from 'three';
import type { Builder, Item } from '../world/builder';
import type { Mat } from '../world/textures';
import { STREET } from './plan';

// The outside front of the building, copied from the photos of the garden, the gates and the street.
// The sizes are estimates. From west to east: the washroom tower, the balcony, the stair tower and the porch.

const HALF = Math.PI / 2;
const YARD = -0.15;
/** The front of the girls' room, the washroom tower and the stair tower. */
const FRONT = 15.1;
const WASHROOM_FRONT = 15.5;
const TOWER_FRONT = 16.7;

type Point = [number, number, number];

/** A box with a top (or bottom) that is larger or smaller than the other end. */
function tapered(w: number, h: number, d: number, topW: number, topD: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
  const at = g.getAttribute('position');
  for (let i = 0; i < at.count; i++) if (at.getY(i) > 0) at.setXYZ(i, (at.getX(i) / w) * topW, at.getY(i), (at.getZ(i) / d) * topD);
  g.computeVertexNormals();
  return g;
}

/** Layers of plaster that come forward step by step. `back` is false when the back touches a wall. */
function cornice(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, h: number, out: number, sides: { left?: boolean; right?: boolean; back?: boolean } = {}): void {
  const { left = true, right = true, back = false } = sides;
  // The first layer is a slope, the others are flat bands.
  const layers = [[0.32, 0.55], [0.14, 0.68], [0.18, 0.84], [0.36, 1]] as const;
  let from = y;
  let before = 0.12;
  for (const [i, [part, reach]] of layers.entries()) {
    const box = (o: number) => ({ x0: x0 - (left ? o : 0), x1: x1 + (right ? o : 0), z0: z0 - (back ? o : 0), z1: z1 + o });
    const top = box(out * reach);
    const low = i ? top : box(out * before);
    const height = h * part;
    const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
    const at = g.getAttribute('position');
    for (let k = 0; k < at.count; k++) {
      const edge = at.getY(k) > 0 ? top : low;
      at.setXYZ(k, at.getX(k) < 0 ? edge.x0 : edge.x1, at.getY(k) > 0 ? height : 0, at.getZ(k) < 0 ? edge.z0 : edge.z1);
    }
    g.computeVertexNormals();
    b.item(0, 0, 0, 0).add(g, 0, from, 0, i === 1 ? 'cementLine' : 'cementDark');
    from += height;
    before = reach;
  }
}

/** The outline of an arch: a straight part with a half circle on top. */
function archPath(shape: THREE.Path, w: number, h: number, back = false): void {
  const r = w / 2;
  if (back) {
    shape.lineTo(r, 0);
    shape.lineTo(r, h - r);
    shape.absarc(0, h - r, r, 0, Math.PI, false);
    shape.lineTo(-r, 0);
  } else {
    shape.moveTo(-r, 0);
    shape.lineTo(-r, h - r);
    shape.absarc(0, h - r, r, Math.PI, 0, true);
    shape.lineTo(r, 0);
  }
}

const solidShape = (shape: THREE.Shape, depth: number) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 18 });

/** A raised plaster frame in the shape of an arch. */
function archFrame(item: Item, y: number, w: number, h: number, band: number, depth: number, mat: Mat): void {
  const shape = new THREE.Shape();
  archPath(shape, w + band * 2, h + band);
  archPath(shape, w, h, true);
  item.add(solidShape(shape, depth), 0, y, 0, mat);
}

/** A window with a round top. The glass is dark from outside; `curtain` shows the green cloth behind it. */
function archWindow(b: Builder, x: number, y: number, z: number, w: number, h: number, band: number, bars: number[], curtain: boolean): void {
  const item = b.item(x, z, 0, y);
  archFrame(item, 0, w, h, band, 0.1, 'cement');
  archFrame(item, 0, w, h, band * 0.55, 0.14, 'cement');
  const pane = new THREE.Shape();
  archPath(pane, w, h);
  item.add(new THREE.ShapeGeometry(pane, 18), 0, 0, 0.012, curtain ? 'curtainGreen' : 'glassDark');
  const f = 0.05;
  archFrame(item, 0, w - f * 2, h - f, f, 0.06, 'bronze');
  item.box(0, 0, 0.03, w, f, 0.06, 'bronze');
  const spring = h - w / 2;
  for (const at of [...bars, spring]) item.box(0, at - f / 2, 0.03, w, f, 0.06, 'bronze');
  // The round part has bars like a fan.
  for (const a of [-0.62, 0, 0.62]) item.add(new THREE.BoxGeometry(0.025, w / 2, 0.04), Math.sin(a) * (w / 4), spring + Math.cos(a) * (w / 4), 0.03, 'bronze', 0, 0, -a);
  if (curtain) item.box(0, 0, 0.03, f, spring, 0.06, 'bronze');
}

/** Thin lines in the plaster, one above the other. */
function grooves(b: Builder, x0: number, x1: number, z: number, y0: number, y1: number): void {
  for (let y = y0; y <= y1; y += 0.55) b.item((x0 + x1) / 2, z, 0, 0).box(0, y, 0.002, x1 - x0, 0.022, 0.006, 'groove');
}

/** Round lamps under an edge. They look down. */
function spots(b: Builder, y: number, places: [number, number][]): void {
  for (const [x, z] of places) b.item(x, z, 0, y).rod(0, -0.012, 0, 0.055, 0.014, 'white', 0.055, 14).rod(0, -0.016, 0, 0.04, 0.006, 'lamp', 0.04, 12);
}

/** The outdoor part of an air conditioner, on two metal arms. */
function airUnit(b: Builder, x: number, y: number, z: number): void {
  const u = b.item(x, z, 0, y).box(0, 0, 0.27, 0.8, 0.52, 0.28, 'white');
  u.add(new THREE.CylinderGeometry(0.21, 0.21, 0.012, 28), -0.13, 0.26, 0.415, 'darkSteel', HALF);
  for (const r of [0.08, 0.13, 0.18, 0.22]) u.add(new THREE.TorusGeometry(r, 0.006, 5, 28), -0.13, 0.26, 0.425, 'white');
  u.add(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 16), -0.13, 0.26, 0.425, 'white', HALF);
  for (let i = 0; i < 5; i++) u.box(-0.402, 0.08 + i * 0.08, 0.27, 0.006, 0.045, 0.2, 'darkSteel');
  for (const side of [-0.28, 0.28]) u.box(side, -0.04, 0.2, 0.04, 0.04, 0.4, 'steel').add(new THREE.BoxGeometry(0.035, 0.035, 0.42), side, -0.14, 0.17, 'steel', -0.55);
  u.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.4, 0.2, 0.25], [0.5, 0.05, 0.2], [0.42, -0.08, 0.12], [0.5, -0.12, 0.02]].map((p) => new THREE.Vector3(...(p as Point)))), 20, 0.018, 6), 0, 0, 0, 'white');
}

/** The tower of the girls' washroom. */
function washroomTower(b: Builder): void {
  const cement = 'cement' as const;
  const top = 8.2;
  b.structure({ x0: -2.9, x1: -0.1, z0: 15.3, z1: WASHROOM_FRONT, y0: -0.3, y1: 3.6 }, cement);
  b.structure({ x0: -2.9, x1: -0.1, z0: 11.35, z1: WASHROOM_FRONT, y0: 3.6, y1: top }, cement);
  b.structure({ x0: -2.95, x1: -0.05, z0: 11.3, z1: WASHROOM_FRONT + 0.05, y0: top, y1: top + 0.07 }, 'cementDark');
  airUnit(b, -3.5, 2.62, 13.3);

  // Front: a tall arch in the middle, with lines in the plaster on both sides
  const x = -1.5;
  archFrame(b.item(x, WASHROOM_FRONT, 0, YARD), 0, 1, 7.75, 0.2, 0.09, cement);
  grooves(b, -2.9, x - 0.7, WASHROOM_FRONT, 0.45, top - 0.2);
  grooves(b, x + 0.7, -0.1, WASHROOM_FRONT, 0.45, top - 0.2);
  const w = b.item(x, WASHROOM_FRONT, 0, 0);
  w.box(0, 1.75, 0.02, 0.62, 0.72, 0.05, 'doorBlack').box(0, 1.82, 0.046, 0.48, 0.58, 0.006, 'darkSteel');
  w.box(0, 6.35, 0.004, 0.46, 0.5, 0.01, 'black').box(0.17, 6.35, 0.012, 0.12, 0.5, 0.01, 'groove').box(0, 6.35, 0.014, 0.46, 0.06, 0.012, 'cementDark');
  // Two open boxes for sockets, with loose wires
  for (const side of [-0.07, 0.07]) b.item(-2.45 + side, WASHROOM_FRONT, 0, 0).box(0, 1.05, 0.004, 0.09, 0.09, 0.01, 'curtain').box(0, 1.07, 0.008, 0.05, 0.05, 0.01, 'black');
  b.item(-2.38, WASHROOM_FRONT, 0, 0).add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 1.07, 0.02], [0.03, 0.9, 0.05], [-0.03, 0.72, 0.03], [0.01, 0.6, 0.04]].map((p) => new THREE.Vector3(...(p as Point)))), 16, 0.005, 5), 0, 0, 0, 'black');
}

/** The girls' room window, the balcony above it, and the small roof over the balcony. */
function balcony(b: Builder): void {
  const cement = 'cement' as const;
  // Raised frame around the large window
  const frame = b.item(2.9, FRONT, 0, 0);
  for (const side of [-1, 1]) frame.box(side * 1.13, YARD, 0.05, 0.24, 2.72, 0.1, cement);
  frame.box(0, 2.42, 0.05, 2.5, 0.16, 0.1, cement).box(0, 2.57, 0.08, 2.62, 0.05, 0.16, 'cementDark').box(0, 2.62, 0.11, 2.72, 0.07, 0.22, cement);
  airUnit(b, 2.3, 2.86, FRONT);

  // The balcony comes forward in three steps.
  const under = 3.5;
  const floor = 3.92;
  const parts = [
    { x0: 0.05, x1: 1.7, depth: 0.6, top: 4.85, left: false, right: false },
    { x0: 1.7, x1: 5.1, depth: 0.95, top: 4.4, left: true, right: true },
    { x0: 5.1, x1: 6.6, depth: 0.45, top: 4.4, left: false, right: false },
  ];
  for (const p of parts) {
    const z = FRONT + p.depth;
    cornice(b, p.x0, p.x1, FRONT, z, under, floor - under, 0.26, p);
    b.structure({ x0: p.x0, x1: p.x1, z0: z - 0.14, z1: z, y0: floor, y1: p.top }, cement);
    b.structure({ x0: p.x0, x1: p.x1, z0: FRONT, z1: z - 0.14, y0: floor, y1: floor + 0.02 }, cement);
    cornice(b, p.x0, p.x1, z - 0.2, z, p.top - 0.04, 0.17, 0.13, p);
  }
  for (const [x0, x1] of [[1.7, 2.5], [4.65, 5.1]] as const) {
    const z = FRONT + 0.95;
    b.structure({ x0, x1, z0: z - 0.16, z1: z + 0.01, y0: floor, y1: 4.85 }, cement);
    cornice(b, x0, x1, z - 0.2, z, 4.81, 0.17, 0.13, { back: true });
  }
  // The sides of the middle part
  for (const [x, top, depth] of [[1.7, 4.85, 0.6], [4.96, 4.85, 0.45]] as const) b.structure({ x0: x, x1: x + 0.14, z0: FRONT + depth - 0.14, z1: FRONT + 0.94, y0: floor, y1: top }, cement);
  spots(b, under, [[0.9, FRONT + 0.32], [2.2, FRONT + 0.55], [3.9, FRONT + 0.55], [5.8, FRONT + 0.25]]);
  b.item(0.95, FRONT + 0.6, 0, 4.18).add(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 12), 0, 0, 0.16, 'white', HALF);

  for (const x of [2.15, 4.35]) archWindow(b, x, 4.05, FRONT, 0.95, 2.05, 0.2, [], true);

  // The roof over the balcony, on two white pipes
  const [x0, x1, z] = [0.45, 6.25, FRONT + 0.95];
  const roof = 6.6;
  cornice(b, x0, x1, FRONT, z, roof, 0.42, 0.32);
  // Only the front half: the back stands against the wall.
  const tiles = new THREE.BoxGeometry(x1 - x0 + 0.4, 1.1, 1.25).toNonIndexed();
  const at = tiles.getAttribute('position');
  for (let i = 0; i < at.count; i++) if (at.getY(i) > 0) at.setXYZ(i, Math.sign(at.getX(i)), 0.55, at.getZ(i) < 0 ? -0.625 : -0.54);
  tiles.computeVertexNormals();
  b.item((x0 + x1) / 2, FRONT + 0.68, 0, roof + 0.42).add(tiles, 0, 0.55, 0, 'redTile');
  b.item(0.85, FRONT + 0.5, 0, 4.98).rod(0, 0, 0, 0.06, roof - 4.98, 'white', 0.06, 16);
  b.item(4.88, FRONT + 0.86, 0, 4.98).rod(0, 0, 0, 0.06, roof - 4.98, 'white', 0.06, 16);
  spots(b, roof, [[1.4, FRONT + 0.7], [2.9, FRONT + 0.7], [4.3, FRONT + 0.7], [5.7, FRONT + 0.7]]);
}

/** The tower with the tall window, on two columns above the front door. */
function stairTower(b: Builder): void {
  const [x0, x1] = [6.6, 11.1];
  const middle = (x0 + x1) / 2;
  const [low, high] = [3.05, 9.6];
  b.structure({ x0, x1, z0: FRONT, z1: TOWER_FRONT, y0: low, y1: high }, (_x, _y, _z, side) => (side === 'down' ? 'whiteWall' : 'cement'));
  cornice(b, x0, x1, FRONT, TOWER_FRONT, high - 0.1, 0.55, 0.55, { back: true });
  b.item(middle, (FRONT + TOWER_FRONT) / 2, 0, high + 0.45).add(tapered(x1 - x0 + 1, 0.5, TOWER_FRONT - FRONT + 1, 2.6, 0.7), 0, 0.25, 0, 'cement');
  // The room above the stairs, behind the tower, has the same edge.
  const [BACK, side] = [11.4, 8.1];
  cornice(b, x0, side, BACK, FRONT - 0.56, high - 0.11, 0.55, 0.55, { back: true });
  b.item((x0 + side) / 2, (BACK + FRONT) / 2, 0, high + 0.43).add(tapered(side - x0 + 1, 0.42, FRONT - BACK + 0.6, 0.9, 2.6), 0, 0.21, 0, 'cement');
  spots(b, high + 0.07, [[x0 - 0.3, TOWER_FRONT + 0.3], [middle, TOWER_FRONT + 0.3], [x1 + 0.3, TOWER_FRONT + 0.3], [x0 - 0.3, FRONT], [x1 + 0.3, FRONT], [side + 0.3, BACK + 0.8], [x0 + 0.3, BACK - 0.3], [side - 0.3, BACK - 0.3]]);

  const [w, h, sill] = [1.3, 4.6, 4.2];
  archWindow(b, middle, sill, TOWER_FRONT, w, h, 0.32, [1.15, 1.75, 3.35], false);
  // The green steps that shine through the glass are the stairs behind it.
  const glow = b.item(middle, TOWER_FRONT, 0, sill);
  for (let i = 0; i < 4; i++) glow.box(-0.45 + i * 0.3, 1.8 + i * 0.12, 0.02, 0.3, 0.16, 0.004, 'curtainGreen');
  cornice(b, middle - 1.05, middle + 1.05, TOWER_FRONT - 0.05, TOWER_FRONT + 0.06, sill - 0.42, 0.4, 0.3);
  spots(b, sill - 0.42, [[middle - 0.6, TOWER_FRONT + 0.1], [middle + 0.6, TOWER_FRONT + 0.1]]);
  grooves(b, x0, middle - w / 2 - 0.36, TOWER_FRONT, 3.55, 9.4);
  grooves(b, middle + w / 2 + 0.36, x1, TOWER_FRONT, 3.55, 9.4);

  // Two columns of raw concrete, and a white arch between them
  for (const x of [x0 + 0.13, x1 - 0.13]) b.structure({ x0: x - 0.13, x1: x + 0.13, z0: TOWER_FRONT - 0.28, z1: TOWER_FRONT - 0.02, y0: YARD - 0.1, y1: low }, 'concrete');
  const half = (x1 - x0) / 2;
  const curve = (y: number, rise: number) => (shape: THREE.Shape, way: 1 | -1) => {
    for (let i = 0; i <= 24; i++) {
      const u = way * (i / 12 - 1);
      // Flat ends, with a soft arch in the middle
      shape.lineTo(u * half, y + (Math.abs(u) > 0.72 ? 0 : rise * Math.cos((u / 0.72) * HALF)));
    }
  };
  const strip = (bottom: ReturnType<typeof curve>, top: ReturnType<typeof curve>) => {
    const shape = new THREE.Shape();
    shape.moveTo(-half, 2.75);
    bottom(shape, 1);
    top(shape, -1);
    return shape;
  };
  const front = b.item(middle, TOWER_FRONT, 0, 0);
  const depth = 0.14;
  front.add(solidShape(strip(curve(2.8, 0.24), curve(low + 0.01, 0)), depth), 0, 0, -depth, 'cement');
  front.add(solidShape(strip(curve(2.7, 0.24), curve(2.8, 0.24)), depth + 0.03), 0, 0, -depth, 'whiteWall');
  for (const x of [x0 + 0.07, x1 - 0.07]) b.item(x, (FRONT + TOWER_FRONT) / 2, 0, 0).box(0, 2.8, 0, 0.14, low - 2.8, TOWER_FRONT - FRONT, 'cement').box(0, 2.7, 0, 0.17, 0.1, TOWER_FRONT - FRONT, 'whiteWall');
}

/** The roof over the large gate and the gym. Its top belongs to the terrace. */
function porch(b: Builder): void {
  const cement = 'cement' as const;
  const [x0, x1, end] = [11.1, 16.3, 19.2];
  const top = 4.6;
  b.structure({ x0, x1, z0: FRONT, z1: end, y0: 3.4, y1: 3.6 }, 'concrete');
  b.structure({ x0, x1: x0 + 0.2, z0: TOWER_FRONT, z1: end, y0: 3.15, y1: top }, cement);
  b.structure({ x0, x1, z0: end - 0.2, z1: end, y0: 3.6, y1: top }, cement);
  b.structure({ x0: 16.1, x1, z0: FRONT, z1: end, y0: 3.4, y1: 3.6 }, cement);
  b.structure({ x0: 16.1, x1, z0: FRONT, z1: end - 0.3, y0: 3.6, y1: 4.65 }, 'brick');
  b.structure({ x0: 16, x1, z0: end - 0.35, z1: end, y0: 3.6, y1: 4.95 }, cement);
  for (const [x, z] of [[11.25, 19.02], [16, 19.02], [16, 16.6]] as const) b.structure({ x0: x - 0.15, x1: x + 0.15, z0: z - 0.15, z1: z + 0.15, y0: YARD - 0.1, y1: 3.4 }, 'concrete');
  // The wide arch above the large gate
  const half = (x1 - x0) / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-half, 2.75);
  for (let i = 0; i <= 28; i++) {
    const u = i / 14 - 1;
    shape.lineTo(u * half, 2.75 + 0.62 * Math.sqrt(1 - u * u));
  }
  shape.lineTo(half, 3.62);
  shape.lineTo(-half, 3.62);
  b.item((x0 + x1) / 2, end, 0, 0).add(solidShape(shape, 0.2), 0, 0, -0.2, cement);
  // The small post at the corner, and the edge with red tiles
  b.structure({ x0: x0 - 0.02, x1: x0 + 0.4, z0: end - 0.4, z1: end + 0.02, y0: 3.6, y1: 5 }, cement);
  b.structure({ x0: x0 - 0.08, x1: x0 + 0.46, z0: end - 0.46, z1: end + 0.08, y0: 5, y1: 5.08 }, 'cementDark');
  b.structure({ x0: x0 - 0.02, x1: x0 + 0.3, z0: TOWER_FRONT, z1: TOWER_FRONT + 0.3, y0: top, y1: 5 }, cement);
  cornice(b, x0 + 0.85, x1 - 0.1, end - 0.1, end + 0.12, 3.72, 0.4, 0.5);
  const g = new THREE.BoxGeometry(x1 - x0 + 0.05, 0.62, 0.66).toNonIndexed();
  const at = g.getAttribute('position');
  for (let i = 0; i < at.count; i++) if (at.getY(i) > 0) at.setXYZ(i, at.getX(i) * 0.9, at.getY(i), -0.33);
  g.computeVertexNormals();
  b.item((x0 + 0.85 + x1 - 0.1) / 2, end + 0.3, 0, 4.12).add(g, 0, 0.31, 0, 'redTile');
  spots(b, 3.4, [[12.2, 17.2], [14.8, 17.2]]);
  spots(b, 3.79, [[12, end + 0.3], [13.8, end + 0.3], [15.6, end + 0.3]]);
}

/** The red and white mast on the roof, with a dish and its wires. */
function mast(b: Builder): void {
  const [x, z, y, h] = [7.4, 13.3, 10.3, 6.7];
  const m = b.item(x, z, 0, y);
  const r = 0.17;
  const leg = (i: number): [number, number] => [Math.cos(i * 2.094) * r, Math.sin(i * 2.094) * r];
  const steps = 19;
  const line = (from: Point, to: Point, thick: number, mat: Mat) => {
    const [a, c] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
    const way = c.clone().sub(a);
    const turn = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize()));
    const mid = a.add(c).multiplyScalar(0.5);
    m.add(new THREE.CylinderGeometry(thick, thick, way.length(), 5), mid.x, mid.y, mid.z, mat, turn.x, turn.y, turn.z);
  };
  for (let s = 0; s < steps; s++) {
    const mat: Mat = Math.floor(s / 3) % 2 ? 'white' : 'red';
    const [lo, hi] = [(s / steps) * h, ((s + 1) / steps) * h];
    for (let i = 0; i < 3; i++) {
      const [a, c] = [leg(i), leg(i + 1)];
      line([a[0], lo, a[1]], [a[0], hi, a[1]], 0.018, mat);
      line([a[0], lo, a[1]], [c[0], hi, c[1]], 0.009, mat);
    }
  }
  m.add(new THREE.SphereGeometry(0.42, 24, 10).scale(1, 0.22, 1), 0, 5.75, 0.3, 'white', HALF - 0.15, 0, 0.25).box(0, 5.6, 0.15, 0.1, 0.3, 0.2, 'white');
  for (const [tx, ty, tz] of [[-7.3, -2.2, 1.6], [3.7, -5.4, 5.6], [-7.3, -2.7, -6.2], [0.6, -2.7, -6.2]] as const) line([0, 5.3, 0], [tx, ty, tz], 0.008, 'black');
  m.solid(0.4, 3, 0.4);
}

/** The wall at the street, small palms in wire cages, the camera, and the cables on the pole. */
function streetWall(b: Builder): void {
  const z = 20.3;
  const [x0, x1, top] = [-4.6, 7.17, 2.3];
  b.structure({ x0: x0 - 0.02, x1, z0: 20.04, z1: 20.36, y0: top, y1: top + 0.09 }, 'cementDark');
  const wall = (x: number, y: number, w: number, h: number, d: number) => b.item(x, z, 0, 0).box(0, y, d / 2, w, h, d, 'cement');
  wall((x0 + x1) / 2, STREET, x1 - x0, 0.55, 0.07);
  wall((x0 + x1) / 2, top - 0.22, x1 - x0, 0.22, 0.05);
  // Raised posts, and two smaller frames between them
  const posts = [-4.4, -2.5, -0.6, 1.05, 3.1, 4.9, 6.95];
  for (const x of posts) wall(x, STREET, 0.3, top - STREET, 0.05);
  // Dark lines where the raised parts meet the wall
  for (const x of posts) for (const side of [-1, 1]) b.item(x + side * 0.158, z, 0, 0).box(0, STREET + 0.55, 0.002, 0.016, top - 0.77 - STREET, 0.006, 'groove');
  b.item((x0 + x1) / 2, z, 0, 0).box(0, top - 0.24, 0.002, x1 - x0, 0.02, 0.006, 'groove');
  for (const [a, c] of [[-0.45, 0.9], [1.2, 2.95]] as const) {
    b.item((a + c) / 2, z, 0, 0).box(0, 1.432, 0.003, c - a - 0.36, 0.018, 0.008, 'groove');
    wall((a + c) / 2, 1.45, c - a, 0.35, 0.03);
    for (const x of [a + 0.09, c - 0.09]) wall(x, STREET, 0.18, 1.45 - STREET, 0.03);
  }
  // Camera, bell and a hanging plant next to the small gate
  b.item(6.95, z, 0, 0).box(0, 1.95, 0.12, 0.05, 0.05, 0.2, 'white').ball(0, 1.92, 0.24, 0.07, 'white').ball(0, 1.9, 0.3, 0.03, 'black').box(0.02, 0.95, 0.06, 0.09, 0.15, 0.03, 'black');
  const plant = b.item(6.35, z, 0, 0);
  for (let i = 0; i < 16; i++) plant.add(new THREE.SphereGeometry(0.1, 6, 4).scale(0.5, 1.7, 0.4), Math.sin(i * 2.3) * 0.12, 1.55 - i * 0.05, 0.12 + Math.cos(i * 1.7) * 0.06, 'leaf', 0.3, i, Math.sin(i * 2.3) * 0.7);

  for (const [x, s] of [[2.2, 1], [3.9, 0.8]] as const) {
    const cage = b.item(x, 21.3, 0, STREET);
    const r = 0.42;
    for (let i = 0; i < 14; i++) cage.rod(Math.cos(i * 0.449) * r, 0, Math.sin(i * 0.449) * r, 0.006, 1.9 * s, 'rust', 0.006, 4);
    for (let i = 0; i < 13; i++) cage.add(new THREE.TorusGeometry(r, 0.006, 4, 20), 0, 0.02 + (i * 1.9 * s) / 12.5, 0, 'rust', HALF);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      const reach = 0.3 + (i % 3) * 0.12;
      const path = new THREE.CatmullRomCurve3([[0, 0.2, 0], [Math.cos(a) * reach * 0.4, 1.1 * s, Math.sin(a) * reach * 0.4], [Math.cos(a) * reach, (1.75 + (i % 2) * 0.3) * s, Math.sin(a) * reach], [Math.cos(a) * reach * 1.7, 1.6 * s, Math.sin(a) * reach * 1.7]].map((p) => new THREE.Vector3(...(p as Point))));
      cage.add(new THREE.TubeGeometry(path, 14, 0.012, 4), 0, 0, 0, 'leaf');
      for (let k = 5; k < 14; k++) {
        const p = path.getPoint(k / 14);
        for (const side of [-1, 1]) cage.add(new THREE.BoxGeometry(0.2, 0.004, 0.025), p.x - Math.sin(a) * side * 0.08, p.y - 0.05, p.z + Math.cos(a) * side * 0.08, 'leaf', 0, -a - HALF * side - 0.5 * side, -0.5 * side);
      }
    }
    cage.solid(0.8, 1.6, 0.8);
  }

  // Coil of cable, meter and loose wires on the pole
  const pole = b.item(6.6, 21.4, 0, STREET);
  for (let i = 0; i < 9; i++) pole.add(new THREE.TorusGeometry(0.26 + (i % 4) * 0.025, 0.012, 5, 26), -0.28 + Math.sin(i * 2) * 0.03, 5.2 + Math.cos(i * 1.6) * 0.04, 0.12 + i * 0.012, 'black', Math.sin(i) * 0.12, 0.25);
  pole.box(-0.02, 1.55, 0.17, 0.26, 0.34, 0.12, 'whiteTop').box(-0.02, 1.7, 0.235, 0.16, 0.08, 0.01, 'softBlack');
  const wire = (points: Point[], r = 0.01) => b.item(0, 0, 0, 0).add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 24, r, 4), 0, 0, 0, 'black');
  wire([[6.5, 5.9, 21.52], [6.46, 4.4, 21.56], [6.55, 2.6, 21.54], [6.5, 1.1, 21.55]], 0.016);
  wire([[6.62, 5.8, 21.52], [6.68, 4.2, 21.58], [6.58, 2.4, 21.55], [6.6, 1.1, 21.54]], 0.014);
  wire([[6.5, 5.5, 21.4], [3, 4.7, 19.5], [-0.1, 5.4, 15.6]]);
  wire([[6.6, 5.6, 21.4], [7.6, 4.2, 19.5], [8.9, 3.75, 17]]);
  wire([[6.7, 5.6, 21.4], [9, 4.6, 20.6], [10.8, 4.95, 19.1]]);
  wire([[6.6, 6.2, 21.4], [12, 5.7, 25], [18, 6.6, 29.2]]);
}

export function buildFacade(b: Builder): void {
  washroomTower(b);
  balcony(b);
  stairTower(b);
  porch(b);
  mast(b);
  streetWall(b);
  // Plain plaster over the window of the stairs: from the street, only the tower is visible there.
  b.structure({ x0: 5.6, x1: 6.6, z0: FRONT, z1: FRONT + 0.03, y0: 4.1, y1: 8.5 }, 'cement', false);
  b.structure({ x0: 6.6, x1: 7.1, z0: FRONT - 0.02, z1: FRONT, y0: 4.1, y1: 8.5 }, 'cement', false);
}
