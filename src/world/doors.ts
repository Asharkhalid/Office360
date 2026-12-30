import * as THREE from 'three';
import { doors, doorTurn, type Door } from '../office/plan';
import type { Leaf } from './physics';
import { createMaterial, patternSize, type Mat } from './textures';

const OPEN = 1.5;
const SPEED = 2.4;

interface Hinge {
  pivot: THREE.Group;
  /** Where the leaf is when the door is closed. */
  closed: THREE.Vector3;
  base: number;
  /** Which way this leaf turns to open towards the positive side. */
  sign: number;
  leaf: Leaf;
}

export class SwingDoor {
  readonly group = new THREE.Group();
  readonly hinges: Hinge[] = [];
  readonly y: number;
  isOpen = false;
  /** -1 to 1. 0 is closed. The sign is the side that the door opens to. */
  private swing = 0;
  private target = 0;
  /** The direction of the wall, seen from above. */
  private readonly way: { dx: number; dz: number };

  constructor(readonly spec: Door) {
    this.y = spec.y ?? 0;
    const w = spec.width / spec.leaves;
    const turn = (doorTurn(spec) * Math.PI) / 180;
    this.way = { dx: Math.cos(turn), dz: Math.sin(turn) };
    const base = -turn;
    for (let i = 0; i < spec.leaves; i++) {
      const pivot = new THREE.Group();
      const end = i ? 1 : -1;
      // A sliding door runs just beside the fixed glass.
      const beside = spec.slide ? 0.05 : 0;
      pivot.position.set(spec.x + (this.way.dx * end * spec.width) / 2 - this.way.dz * beside, this.y, spec.z + (this.way.dz * end * spec.width) / 2 + this.way.dx * beside);
      const closed = pivot.position.clone();
      pivot.add(buildLeaf(spec, w - 0.002));
      this.group.add(pivot);
      const sign = i ? 1 : -1;
      const leaf = { x: pivot.position.x, z: pivot.position.z, dx: 0, dz: 0, length: w, y0: this.y, y1: this.y + spec.height };
      this.hinges.push({ pivot, closed, base: base + (i ? Math.PI : 0), sign, leaf });
    }
    this.group.traverse((part) => {
      part.userData.door = this;
      if (part instanceof THREE.Mesh) part.castShadow = part.receiveShadow = true;
    });
    this.apply();
  }

  get isMoving(): boolean {
    return this.swing !== this.target;
  }

  /** A place seen from the middle of the door: along the wall, and away from it. */
  place(x: number, z: number): { along: number; across: number; dx: number; dz: number } {
    const { dx, dz } = this.way;
    const [px, pz] = [x - this.spec.x, z - this.spec.z];
    return { along: px * dx + pz * dz, across: pz * dx - px * dz, dx, dz };
  }

  distanceTo(x: number, z: number): number {
    const { along, across } = this.place(x, z);
    return Math.hypot(Math.max(0, Math.abs(along) - this.spec.width / 2), across);
  }

  /** Is somebody standing between the door posts? */
  isBlockedBy(x: number, z: number): boolean {
    return this.distanceTo(x, z) < 0.25;
  }

  /** The door always opens away from the person. */
  toggle(x: number, z: number): void {
    this.isOpen = !this.isOpen;
    this.target = !this.isOpen ? 0 : this.spec.slide ? 1 : (this.place(x, z).across > 0 ? -1 : 1);
  }

  update(dt: number): boolean {
    if (!this.isMoving) return false;
    const step = (dt * SPEED) / OPEN;
    const gap = this.target - this.swing;
    this.swing = Math.abs(gap) <= step ? this.target : this.swing + Math.sign(gap) * step;
    this.apply();
    return true;
  }

  private apply(): void {
    const eased = Math.sin((this.swing * Math.PI) / 2) * OPEN;
    const { slide, width } = this.spec;
    const along = slide ? (slide * (width - 0.04) * eased) / OPEN : 0;
    for (const { pivot, closed, base, sign, leaf } of this.hinges) {
      pivot.position.set(closed.x + this.way.dx * along, closed.y, closed.z + this.way.dz * along);
      leaf.x = pivot.position.x;
      leaf.z = pivot.position.z;
      const angle = slide ? base : base + sign * eased;
      pivot.rotation.y = angle;
      leaf.dx = Math.cos(angle);
      leaf.dz = -Math.sin(angle);
    }
  }
}

const materials = new Map<Mat, THREE.Material>();
const cube = new THREE.BoxGeometry(1, 1, 1);

function material(mat: Mat): THREE.Material {
  if (!materials.has(mat)) materials.set(mat, createMaterial(mat, false));
  return materials.get(mat)!;
}

/** One leaf. The hinge is at x = 0 and the leaf goes to the right. */
function buildLeaf(spec: Door, w: number): THREE.Group {
  const g = new THREE.Group();
  const h = spec.height;
  const part = (x: number, y: number, z: number, pw: number, ph: number, pd: number, mat: Mat) => {
    let geometry: THREE.BufferGeometry = cube;
    const size = patternSize(mat);
    if (size !== 1) {
      geometry = cube.clone();
      const uv = geometry.getAttribute('uv');
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * pw) / size, (uv.getY(i) * ph) / size);
    }
    const mesh = new THREE.Mesh(geometry, material(mat));
    mesh.scale.set(pw, ph, pd);
    mesh.position.set(x, y + ph / 2, z);
    g.add(mesh);
  };
  /** The same part on both sides of the leaf. */
  const both = (x: number, y: number, z: number, pw: number, ph: number, pd: number, mat: Mat) => {
    part(x, y, z, pw, ph, pd, mat);
    part(x, y, -z, pw, ph, pd, mat);
  };
  /** A photo of the real door on both sides. For double doors each leaf shows its own half. */
  const photo = (mat: Mat, depth: number) => {
    for (const side of [1, -1]) {
      const plane = new THREE.PlaneGeometry(w, h);
      if (spec.leaves === 2) {
        const uv = plane.getAttribute('uv');
        // The hinge is at the outer edge. Seen with the hinge on the left, this is the left half.
        for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (side === 1 ? 0 : 0.5));
      }
      const mesh = new THREE.Mesh(plane, material(mat));
      mesh.position.set(w / 2, h / 2, side * depth);
      if (side < 0) mesh.rotation.y = Math.PI;
      g.add(mesh);
    }
  };
  const handle = (mat: Mat) => {
    both(w - 0.07, 0.95, 0.035, 0.035, 0.2, 0.012, mat);
    both(w - 0.12, 1.06, 0.06, 0.13, 0.022, 0.022, mat);
  };
  const panels = (mat: Mat, raised: Mat) => {
    part(w / 2, 0, 0, w, h, 0.04, mat);
    const m = 0.09;
    for (const [y, ph] of [[0.12, 0.32], [0.55, 0.32], [1.0, h - 1.12]] as const) {
      const columns = w > 0.75 ? 2 : 1;
      const pw = (w - m * (columns + 1)) / columns;
      for (let i = 0; i < columns; i++) {
        const x = m + pw / 2 + i * (pw + m);
        both(x, y, 0.022, pw, ph, 0.014, raised);
        both(x, y + 0.05, 0.03, pw - 0.1, ph - 0.1, 0.012, raised);
      }
    }
  };

  switch (spec.style) {
    case 'gate-small':
    case 'gate-large':
      part(w / 2, 0.02, 0, w, h - 0.02, 0.04, 'doorGreen');
      photo(spec.style, 0.022);
      break;
    case 'gate-plain':
      part(w / 2, 0.02, 0, w, h - 0.02, 0.03, 'doorGreen');
      for (let x = 0.05; x < w - 0.02; x += 0.075) both(x, 0.06, 0.02, 0.035, h - 0.12, 0.016, 'doorGreen');
      for (const y of [0.02, h - 0.05]) part(w / 2, y, 0, w, 0.05, 0.07, 'doorGreen');
      for (const x of [0.025, w - 0.025]) part(x, 0.02, 0, 0.05, h - 0.02, 0.07, 'doorGreen');
      for (let x = 0.1; x < w; x += 0.15) part(x, h, 0, 0.014, 0.2, 0.014, 'doorGreen');
      both(w - 0.16, 1.05, 0.05, 0.2, 0.03, 0.02, 'steel');
      both(w - 0.3, 1.12, 0.05, 0.03, 0.2, 0.03, 'steel');
      break;
    case 'front':
      part(w / 2, 0, 0, w, h, 0.05, 'doorBlack');
      photo('front-door', 0.027);
      break;
    case 'black':
      panels('doorBlack', 'softBlack');
      handle('bronze');
      break;
    case 'black-glass': {
      const s = 0.09;
      part(s / 2, 0, 0, s, h, 0.045, 'doorBlack');
      part(w - s / 2, 0, 0, s, h, 0.045, 'doorBlack');
      for (const y of [0, 0.5, 0.98, 1.42, h - 0.12]) part(w / 2, y, 0, w, y ? 0.09 : 0.14, 0.045, 'doorBlack');
      part(w / 2, 0, 0, 0.035, h, 0.035, 'doorBlack');
      part(w / 2, 0.1, 0, w - 0.05, h - 0.2, 0.008, 'glassClear');
      handle('bronze');
      break;
    }
    case 'washroom':
      for (const x of [0.04, w - 0.04]) part(x, 0, 0, 0.08, h, 0.045, 'bronze');
      for (const y of [0, 1.32, h - 0.08]) part(w / 2, y, 0, w, 0.08, 0.045, 'bronze');
      part(w / 2, 0.08, 0, w - 0.12, 1.26, 0.02, 'bronze');
      for (let y = 0.14; y < 1.3; y += 0.075) both(w / 2, y, 0.012, w - 0.16, 0.012, 0.01, 'darkSteel');
      part(w / 2, 1.4, 0, w - 0.12, h - 1.48, 0.014, 'glassFloral');
      handle('steel');
      break;
    case 'glass':
      for (const x of [0.03, w - 0.03]) part(x, 0, 0, 0.06, h, 0.045, 'bronze');
      for (const y of [0, h - 0.06]) part(w / 2, y, 0, w, 0.06, 0.045, 'bronze');
      part(w / 2, 0.06, 0, w - 0.1, 1.15, 0.012, 'glassFrost');
      part(w / 2, 1.21, 0, w - 0.1, h - 1.27, 0.01, 'glassClear');
      if (spec.slide) {
        // A long grip on each side
        for (const y of [1.02, 1.24]) both(w - 0.03, y, 0.035, 0.02, 0.02, 0.04, 'bronze');
        both(w - 0.03, 1.02, 0.06, 0.02, 0.24, 0.02, 'bronze');
      } else handle('steel');
      break;
    case 'metal':
      part(w / 2, 0.02, 0, w, h - 0.26, 0.02, 'sheetMetal');
      for (const x of [0.025, w - 0.025]) part(x, 0, 0, 0.05, h, 0.05, 'darkSteel');
      // Open part at the top, with a few thin bars
      for (const x of [0.2, 0.35, 0.5, 0.65, 0.8]) part(w * x, h - 0.24, 0, 0.012, 0.2, 0.012, 'darkSteel');
      for (const y of [0, h / 2, h - 0.28, h - 0.05]) part(w / 2, y, 0, w, 0.05, 0.05, 'darkSteel');
      both(w - 0.16, h / 2 + 0.02, 0.05, 0.24, 0.025, 0.025, 'bronze');
      break;
    case 'wood':
      panels('pine', 'pine');
      handle('black');
      break;
  }
  return g;
}

export const createDoors = (): SwingDoor[] => doors.map((spec) => new SwingDoor(spec));
