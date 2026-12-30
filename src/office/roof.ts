import * as THREE from 'three';
import type { Builder } from '../world/builder';
import type { Mat } from '../world/textures';
import { FLOOR_2, ROOF } from './plan';

// The things on the first floor and its terrace, copied from the photos. The sizes are estimates.

type Point = [number, number, number];
const tube = (points: Point[], r: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), points.length * 6, r, 5);

/** A row of solar panels on steel posts and brick feet. The front (low) side looks to `turn`. */
function solarRow(b: Builder, x: number, z: number, y: number, turn: number, panels: number, height: number, tilt = 0.2): void {
  const [w, d] = [1.13, 2.25];
  const row = b.item(x, z, turn, y);
  const at = (u: number) => height - Math.sin(tilt) * u;
  for (let i = 0; i < panels; i++) {
    const px = (i - (panels - 1) / 2) * (w + 0.03);
    row.add(new THREE.BoxGeometry(w, 0.035, d), px, height, 0, 'steel', tilt);
    row.add(new THREE.BoxGeometry(w - 0.05, 0.01, d - 0.05), px, height + 0.018, 0.004, 'solar', tilt);
  }
  const width = panels * (w + 0.03);
  for (const u of [-0.75, 0.75]) {
    row.add(new THREE.BoxGeometry(width, 0.05, 0.05), 0, at(u) - 0.05, u, 'steel');
    const posts = Math.max(2, Math.round(width / 1.7));
    for (let i = 0; i < posts; i++) {
      const px = (i / (posts - 1) - 0.5) * (width - 0.5);
      const foot = Math.min(0.22, at(u) * 0.5);
      row.box(px, 0, u, 0.34, foot, 0.3, 'brick').box(px, foot, u, 0.3, 0.03, 0.26, 'concrete').box(px, foot, u, 0.05, at(u) - foot - 0.05, 0.05, 'steel');
    }
  }
  row.solid(width, height + 0.4, d * 0.96);
}

/** The panels that stand on the terrace, the two that lie on old tiles, and the other loose things. */
function terrace(b: Builder): void {
  const y = FLOOR_2;
  solarRow(b, 0.9, 4.2, y, 90, 4, 0.95);
  solarRow(b, -2, 5, y, 90, 3, 0.55, 0.16);
  // Heaps of cement at the low side, with a cable from one to the next
  for (const z of [3.6, 5, 6.4]) b.item(-3.25, z, 0, y).add(new THREE.ConeGeometry(0.24, 0.2, 12), 0, 0.1, 0, 'concrete');
  b.item(0, 0, 0, y).add(tube([[-3.1, 0.02, 7], [-3.4, 0.02, 6.2], [-3.3, 0.02, 5.4], [-3.55, 0.02, 4.4], [-3.2, 0.02, 3.2], [-2.9, 0.02, 2], [-3, 0.02, 0.6]], 0.012), 0, 0, 0, 'black');

  // Two panels that lie on curved cement tiles and red bricks
  const low = b.item(4.6, 4.3, 90, y);
  for (const x of [-0.62, 0.62]) low.add(new THREE.BoxGeometry(1.13, 0.035, 2.25), x, 0.2, 0, 'steel', 0.05).add(new THREE.BoxGeometry(1.08, 0.01, 2.2), x, 0.219, 0, 'solar', 0.05);
  for (let i = 0; i < 9; i++) low.add(new THREE.CylinderGeometry(0.1, 0.1, 0.34, 10, 1, false, 0, Math.PI), -1.15 + i * 0.28, 0.03, 1.1, 'concrete', Math.PI / 2, Math.PI);
  low.box(0.2, 0, -1.08, 2.2, 0.07, 0.14, 'redTile').box(0.3, 0.07, -1.1, 2, 0.07, 0.12, 'redTile').solid(2.5, 0.6, 2.4);
  b.item(5.95, 3.2, 90, y).box(0, 0, 0, 1.9, 0.05, 0.05, 'rust').box(0.2, 0, 0.12, 1.7, 0.05, 0.05, 'steel');

  // The water point in the corner: a low edge, a green pipe, white pipes and a cover
  const water = b.item(-2.7, -0.3, 0, y);
  for (const [x, z, w, d] of [[0, 0.85, 1.9, 0.06], [0.95, 0, 0.06, 1.7]] as const) water.box(x, 0, z, w, 0.05, d, 'concrete');
  water.box(-0.7, 0, -0.45, 0.8, 0.06, 0.7, 'cementDark').box(-0.7, 0.06, -0.45, 0.6, 0.06, 0.45, 'concrete');
  water.rod(0.35, 0, 0.3, 0.018, 0.6, 'green').add(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 8), 0.35, 0.6, 0.3, 'green', 0, 0, Math.PI / 2);
  water.rod(0.7, 0, 0.55, 0.045, 0.22, 'white').rod(-1, 0, -0.75, 0.055, 0.5, 'white').rod(-0.82, 0, -0.78, 0.055, 0.34, 'white').rod(-0.82, 0.34, -0.78, 0.07, 0.04, 'white');

  // Gravel at the corner next to the exit door
  const heap = b.item(8.4, 6.85, 0, y);
  heap.add(new THREE.ConeGeometry(0.6, 0.26, 18).scale(1.15, 1, 0.9), 0, 0.13, 0, 'gravel').add(new THREE.CylinderGeometry(0.85, 0.95, 0.015, 18), 0.1, 0.008, 0, 'gravel');

  // Old scaffold parts against the washroom tower, and the long white drain pipe
  for (const [x, lean] of [[-0.75, -0.2], [-0.62, -0.12], [-0.95, -0.28]] as const) b.item(x, 11.1, 0, y).add(new THREE.CylinderGeometry(0.02, 0.02, 2.1, 8), 0, 1.02, 0, 'rust', 0.12, 0, lean);
  b.item(-1.7, 11.1, 0, y).box(-0.12, 0, 0, 0.05, 1.05, 0.05, 'rust', 0.1).box(0.1, 0, 0, 0.05, 1.05, 0.05, 'rust', 0.1).box(0, 1, 0.05, 0.36, 0.05, 0.06, 'rust').box(0, 0.45, 0, 0.3, 0.04, 0.05, 'rust');
  b.item(-0.18, 6.98, 0, y).rod(0, 0, 0, 0.055, 3.75, 'white', 0.055, 14).ball(0, 3.75, 0, 0.08, 'white');

  // The bare bricks in the plaster of the north wall
  const wall = (x0: number, x1: number, y0: number, y1: number, d: number, mat: Mat) => b.item((x0 + x1) / 2, 6.9 - d / 2, 0, y).box(0, y0, 0, x1 - x0, y1 - y0, d, mat);
  for (const [x0, x1] of [[5.95, 7.6], [0.75, 4.9]] as const) {
    wall(x0, x1, 0, 2.75, 0.012, 'brick');
    wall(x0 - 0.03, x1 + 0.03, 2.75, 2.79, 0.03, 'cementDark');
    for (const x of [x0 - 0.015, x1 + 0.015]) wall(x - 0.015, x + 0.015, 0, 2.75, 0.03, 'cementDark');
  }
  for (const x of [5.4, 0.45]) wall(x - 0.06, x + 0.06, 1.2, 1.28, 0.02, 'black');
  wall(-0.1, 0.18, 0, 1.45, 0.16, 'cement');
  wall(7.83, 8.1, 0, 1.45, 0.16, 'cement');
  // Bricks that stick out next to the exit door, for a wall that is not built yet
  for (let i = 0; i < 28; i++) b.item(8.1, 7.2, 0, y).box(i % 2 ? 0.05 : 0.02, i * 0.095, 0, i % 2 ? 0.1 : 0.04, 0.085, 0.26, 'brick');

  // Loose wires on the outside of the stair tower
  b.item(0, 0, 0, 0).add(tube([[8.12, 9.4, 14.5], [8.14, 7.6, 14.2], [8.13, 6.6, 13.9]], 0.01), 0, 0, 0, 'black').add(tube([[8.12, 9.3, 12], [8.18, 8.1, 11.9], [8.13, 7, 11.6]], 0.008), 0, 0, 0, 'white').add(tube([[8.13, 5.4, 14.9], [8.14, 6.2, 12], [8.13, 6.9, 8.4], [8.12, 7.6, 7.1]], 0.012), 0, 0, 0, 'black');
}

/** The solar inverter and its two small boxes, on the wall next to the exit door. */
function inverter(b: Builder): void {
  const i = b.item(7.9, 9.4, 90, FLOOR_2);
  i.box(0, 1.55, 0.08, 0.4, 0.58, 0.16, 'softBlack').add(new THREE.BoxGeometry(0.41, 0.2, 0.05), 0, 1.87, 0.17, 'black', 0.12).add(new THREE.BoxGeometry(0.4, 0.22, 0.05), 0, 1.66, 0.17, 'softBlack', -0.12);
  i.box(0, 1.85, 0.2, 0.1, 0.06, 0.006, 'steel').box(-0.05, 2.03, 0.163, 0.17, 0.03, 0.006, 'red').box(0, 1.92, 0.195, 0.03, 0.008, 0.006, 'tableBlue');
  for (const x of [-0.05, 0, 0.05]) i.box(x, 1.65, 0.198, 0.045, 0.045, 0.004, 'yellow');
  for (let k = 0; k < 8; k++) i.rod(-0.16 + k * 0.045, 1.49, 0.09, 0.014, 0.06, 'black');
  i.add(tube([[-0.16, 1.5, 0.09], [-0.15, 1.35, 0.06], [0, 1.27, 0.03], [0.1, 1.24, 0.04], [0.15, 1.35, 0.06], [0.155, 1.5, 0.09]], 0.008), 0, 0, 0, 'red').add(tube([[-0.13, 1.5, 0.09], [-0.12, 1.33, 0.05], [0.02, 1.26, 0.02]], 0.007), 0, 0, 0, 'white');
  i.box(-0.36, 1.16, 0.03, 0.3, 0.22, 0.06, 'white').box(-0.36, 1.2, 0.062, 0.24, 0.12, 0.006, 'green').box(-0.29, 1.24, 0.066, 0.03, 0.03, 0.004, 'lime').box(-0.4, 1.23, 0.066, 0.05, 0.05, 0.004, 'softBlack');
  i.box(0.42, 1.18, 0.03, 0.22, 0.18, 0.06, 'whiteTop').box(0.42, 1.21, 0.062, 0.14, 0.11, 0.006, 'steel');
}

/** The tall window above the landings. It goes up to the roof stairs and has a round top. */
function stairWindow(b: Builder): void {
  const [x, bottom, w, top] = [6.35, 4.25, 1.2, 8.4];
  const parts: [number, number, number][] = [[bottom, 7, FLOOR_2], [7, top, ROOF]];
  for (const [y0, y1, floor] of parts) {
    const f = b.item(x, 14.97, 180, floor);
    for (const side of [-1, 1]) f.box(side * (w / 2 - 0.03), y0 - floor, 0, 0.06, y1 - y0, 0.09, 'bronze');
  }
  const lower = b.item(x, 14.97, 180, FLOOR_2);
  for (const y of [bottom, 5.35, 6.05]) lower.box(0, y - FLOOR_2, 0, w, 0.06, 0.09, 'bronze');
  const upper = b.item(x, 14.97, 180, ROOF);
  const spring = top - w / 2 - ROOF;
  upper.box(0, spring, 0, w, 0.06, 0.09, 'bronze');
  for (const a of [-0.6, 0.6]) upper.add(new THREE.BoxGeometry(0.03, w / 2, 0.05), (Math.sin(a) * w) / 4, spring + (Math.cos(a) * w) / 4, 0, 'bronze', 0, 0, -a);
  // Plaster in the two corners above the round top, and a bent frame below it
  const corner = new THREE.Shape();
  corner.moveTo(-w / 2, 0);
  corner.absarc(0, 0, w / 2, Math.PI, 0, true);
  corner.lineTo(w / 2, w / 2 + 0.02);
  corner.lineTo(-w / 2, w / 2 + 0.02);
  upper.add(new THREE.ExtrudeGeometry(corner, { depth: 0.1, bevelEnabled: false, curveSegments: 16 }), 0, spring, -0.03, 'plasterGreen');
  upper.add(new THREE.TorusGeometry(w / 2 - 0.02, 0.03, 6, 24, Math.PI), 0, spring, 0.03, 'bronze');
}

export function buildFirstFloor(b: Builder): void {
  terrace(b);
  inverter(b);
  stairWindow(b);
  // The row of panels on the roof
  solarRow(b, 3.6, 8.6, ROOF, 0, 5, 0.6, 0.16);
  // Boards on the landing of the roof stairs
  b.item(5.3, 14.6, 90, ROOF).box(0, 6.48 - ROOF, 0, 0.5, 0.62, 0.05, 'pine', -0.1).box(-0.1, 6.48 - ROOF, 0.05, 0.3, 0.5, 0.04, 'darkSteel', -0.12);
}
