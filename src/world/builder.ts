import * as THREE from 'three';
import { cornerRoom, type Room } from '../office/plan';
import { hitBox, type Box, type Leaf } from './physics';
import { createMaterial, isPicture, isSeeThrough, patternSize, type Mat } from './textures';

interface Batch {
  mat: Mat;
  baked: boolean;
  position: number[];
  normal: number[];
  uv: number[];
  index: number[];
  /** The room that lights each corner. Only for baked surfaces. */
  room: Room[];
}

type Point = [number, number, number];
type Paint = Mat | ((x: number, y: number, z: number, side: 'wall' | 'up' | 'down', room: Room | undefined) => Mat);

/** Collects all fixed parts of the building, then joins them into a few fast meshes. */
export class Builder {
  readonly colliders: Box[] = [];
  /** Walls that are not parallel to x or z. People cannot walk through them. */
  readonly slants: Leaf[] = [];
  private occluders: Box[] = [];
  private batches = new Map<string, Batch>();
  private matrix = new THREE.Matrix4();

  constructor(private rooms: Room[]) {}

  roomAt(x: number, y: number, z: number): Room | undefined {
    return this.rooms.find((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1 && y > r.y - 0.12 && y < r.y + r.h + 0.22);
  }

  private batch(mat: Mat, baked: boolean): Batch {
    const key = `${mat}|${baked}`;
    let batch = this.batches.get(key);
    if (!batch) this.batches.set(key, (batch = { mat, baked, position: [], normal: [], uv: [], index: [], room: [] }));
    return batch;
  }

  /** A large straight block: wall, floor or slab. It is cut into pieces, so each room has its own paint and light. */
  structure(b: Box, paint: Paint, solid = true): void {
    if (b.x1 - b.x0 < 1e-4 || b.y1 - b.y0 < 1e-4 || b.z1 - b.z0 < 1e-4) return;
    if (solid) this.colliders.push(b);
    this.occluders.push(b);
    const lo: Point = [b.x0, b.y0, b.z0];
    const hi: Point = [b.x1, b.y1, b.z1];
    const cuts = [0, 1, 2].map((axis) => this.cuts(axis, lo[axis]!, hi[axis]!));
    for (let axis = 0; axis < 3; axis++) {
      const p = axis === 0 ? 2 : 0;
      const q = axis === 1 ? 2 : 1;
      for (const sign of [1, -1]) {
        const flip = axis === 2 ? sign < 0 : sign > 0;
        const w = sign > 0 ? hi[axis]! : lo[axis]!;
        for (let i = 0; i + 1 < cuts[p]!.length; i++) {
          for (let j = 0; j + 1 < cuts[q]!.length; j++) {
            const at = (a: number, c: number): Point => {
              const point: Point = [0, 0, 0];
              point[axis] = w;
              point[p] = a;
              point[q] = c;
              return point;
            };
            const [a0, a1, c0, c1] = [cuts[p]![i]!, cuts[p]![i + 1]!, cuts[q]![j]!, cuts[q]![j + 1]!];
            const middle = at((a0 + a1) / 2, (c0 + c1) / 2);
            middle[axis]! += sign * 0.06;
            const room = this.roomAt(...middle);
            const mat = typeof paint === 'string' ? paint : paint(...middle, axis !== 1 ? 'wall' : sign > 0 ? 'up' : 'down', room);
            const normal: Point = [0, 0, 0];
            normal[axis] = sign;
            const corners = [at(a0, c0), at(a1, c0), at(a1, c1), at(a0, c1)];
            if (flip) corners.reverse();
            this.quad(corners, normal, mat, room, corners.map((k) => [k[p]! / patternSize(mat), k[q]! / patternSize(mat)]));
          }
        }
      }
    }
  }

  private cuts(axis: number, a: number, b: number): number[] {
    const at = new Set([a, b]);
    const step = 0.5;
    for (let v = Math.ceil(a / step) * step; v < b; v += step) at.add(v);
    for (const r of this.rooms) {
      for (const v of axis === 0 ? [r.x0, r.x1] : axis === 2 ? [r.z0, r.z1] : [r.y, r.y + 0.1, r.y + 1.2, r.y + 1.5, r.y + 2.1]) at.add(v);
    }
    return [...at].filter((v) => v >= a && v <= b).sort((x, y) => x - y).filter((v, i, all) => !i || v - all[i - 1]! > 1e-3);
  }

  quad(corners: Point[], normal: Point, mat: Mat, room: Room | undefined, uv: number[][]): void {
    const batch = this.batch(mat, !!room);
    const first = batch.position.length / 3;
    corners.forEach((corner, i) => {
      batch.position.push(...corner);
      batch.normal.push(...normal);
      batch.uv.push(uv[i]![0]!, uv[i]![1]!);
      if (room) batch.room.push(room);
    });
    batch.index.push(first, first + 1, first + 2, first, first + 2, first + 3);
  }

  /** Any other shape. */
  shape(geometry: THREE.BufferGeometry, matrix: THREE.Matrix4, mat: Mat, room: Room | undefined): void {
    const g = geometry.clone().applyMatrix4(matrix);
    const batch = this.batch(mat, !!room);
    const first = batch.position.length / 3;
    const position = g.getAttribute('position');
    const normal = g.getAttribute('normal');
    const uv = g.getAttribute('uv');
    const size = patternSize(mat);
    for (let i = 0; i < position.count; i++) {
      const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
      batch.position.push(x, y, z);
      batch.normal.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      if (isPicture(mat)) batch.uv.push(uv.getX(i), uv.getY(i));
      else {
        const [nx, ny] = [Math.abs(normal.getX(i)), Math.abs(normal.getY(i))];
        batch.uv.push((nx > 0.6 ? z : x) / size, (ny > 0.6 ? z : y) / size);
      }
      if (room) batch.room.push(room);
    }
    const index = g.getIndex();
    if (index) for (let i = 0; i < index.count; i++) batch.index.push(first + index.getX(i));
    else for (let i = 0; i < position.count; i++) batch.index.push(first + i);
    g.dispose();
  }

  /** Starts a piece of furniture. Its parts are placed from its own middle; its front looks to +z. */
  item(x: number, z: number, turn = 0, y?: number): Item {
    // Without a height, the item stands on the ground floor.
    const corner = (y ?? 0) < 3.4 ? cornerRoom(x, z) : undefined;
    const room = corner ?? (y === undefined ? this.rooms.find((r) => r.y === 0 && x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) : this.roomAt(x, y + 0.05, z));
    const floor = y ?? room?.y ?? 0;
    const matrix = this.matrix.clone().makeRotationY((-turn * Math.PI) / 180).setPosition(x, floor, z);
    return new Item(this, matrix, room);
  }

  block(box: Box): void {
    this.colliders.push(box);
  }

  shade(box: Box): void {
    this.occluders.push(box);
  }

  /** Works out the light on every indoor corner, and makes the meshes. */
  async finish(scene: THREE.Scene, progress: (part: number) => void): Promise<void> {
    const near = new Map<Room, Box[]>();
    const known = new Map<string, number>();
    const all = [...this.batches.values()];
    const total = all.reduce((sum, b) => sum + (b.baked ? b.position.length : 0), 0) || 1;
    let done = 0;
    let pause = performance.now();
    for (const batch of all) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(batch.position, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(batch.normal, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(batch.uv, 2));
      geometry.setIndex(batch.index);
      if (batch.baked) {
        const colour = new Float32Array(batch.position.length);
        for (let i = 0; i < batch.room.length; i++) {
          const room = batch.room[i]!;
          if (!near.has(room)) {
            near.set(room, this.occluders.filter((b) => b.x1 > room.x0 && b.x0 < room.x1 && b.z1 > room.z0 && b.z0 < room.z1 && b.y1 > room.y - 0.3 && b.y0 < room.y + room.h + 0.4));
          }
          const k = i * 3;
          // Corners that touch share their light, which saves most of the work.
          const cm = (v: number) => Math.round(v * 40);
          const [p, n] = [batch.position, batch.normal];
          const key = `${room.id},${cm(p[k]!)},${cm(p[k + 1]!)},${cm(p[k + 2]!)},${Math.round(n[k]! * 3)},${Math.round(n[k + 1]! * 3)},${Math.round(n[k + 2]! * 3)}`;
          let light = batch.mat === 'lamp' || batch.mat === 'windowView' ? 1 : known.get(key);
          if (light === undefined) known.set(key, (light = lightAt(room, near.get(room)!, p, n, k)));
          const tint = room.tint ?? [1, 1, 1];
          for (let c = 0; c < 3; c++) colour[k + c] = light * tint[c]!;
          if (i % 500 === 0 && performance.now() - pause > 40) {
            progress((done + k) / total);
            await new Promise((resolve) => setTimeout(resolve));
            pause = performance.now();
          }
        }
        geometry.setAttribute('color', new THREE.BufferAttribute(colour, 3));
        done += batch.position.length;
      }
      const mesh = new THREE.Mesh(geometry, createMaterial(batch.mat, batch.baked));
      const solid = !isSeeThrough(batch.mat);
      mesh.castShadow = solid;
      mesh.receiveShadow = !batch.baked;
      mesh.renderOrder = solid ? 0 : 2;
      mesh.matrixAutoUpdate = false;
      scene.add(mesh);
    }
    this.batches.clear();
  }
}

const RAYS: Point[] = [
  [0, 0, 1], [0.7, 0, 0.7], [-0.7, 0, 0.7], [0, 0.7, 0.7], [0, -0.7, 0.7], [0.65, 0.65, 0.4], [-0.65, -0.65, 0.4], [0.65, -0.65, 0.4], [-0.65, 0.65, 0.4],
];

function lightAt(room: Room, boxes: Box[], position: number[], normal: number[], k: number): number {
  const [nx, ny, nz] = [normal[k]!, normal[k + 1]!, normal[k + 2]!];
  const inset = (v: number, lo: number, hi: number) => Math.max(lo + 0.14, Math.min(hi - 0.14, v));
  // Corners may end inside the next wall. The light is measured just inside the room.
  const x = inset(position[k]! + nx * 0.03, room.x0, room.x1);
  const y = Math.max(room.y + 0.03, Math.min(room.y + room.h - 0.03, position[k + 1]! + ny * 0.03));
  const z = inset(position[k + 2]! + nz * 0.03, room.z0, room.z1);

  const blocked = (dx: number, dy: number, dz: number): number => {
    let hit = 1;
    for (const b of boxes) {
      if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1 && z > b.z0 && z < b.z1) continue;
      hit = Math.min(hit, hitBox(b, x, y, z, dx, dy, dz));
      if (hit < 0.02) break;
    }
    return hit;
  };

  // Light from everywhere, less in corners and under tables.
  const [tx, ty, tz] = Math.abs(ny) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const [ux, uy, uz] = [ty * nz - tz * ny, tz * nx - tx * nz, tx * ny - ty * nx];
  const length = Math.hypot(ux, uy, uz) || 1;
  const [ax, ay, az] = [ux / length, uy / length, uz / length];
  const [bx, by, bz] = [ny * az - nz * ay, nz * ax - nx * az, nx * ay - ny * ax];
  let open = 0;
  const reach = 0.9;
  for (const [a, b, c] of RAYS) {
    open += blocked((ax * a + bx * b + nx * c) * reach, (ay * a + by * b + ny * c) * reach, (az * a + bz * b + nz * c) * reach);
  }
  open /= RAYS.length;
  let light = (ny < -0.5 ? 0.62 : 0.5) * (0.3 + 0.7 * open);

  for (const [lx, lz, power = 1] of room.lights) {
    for (const shift of [-0.22, 0.22]) {
      const [dx, dy, dz] = [lx + shift - x, room.y + room.h - 0.12 - y, lz + shift * 0.7 - z];
      const d2 = dx * dx + dy * dy + dz * dz;
      const facing = (dx * nx + dy * ny + dz * nz) / Math.sqrt(d2);
      if (facing <= 0) continue;
      if (blocked(dx * 0.98, dy * 0.98, dz * 0.98) < 1) continue;
      light += (power * 1.35 * facing) / (d2 + 1.4);
    }
  }
  // Like a camera: bright places get softer instead of plain white.
  return 1 - Math.exp(-1.45 * light * (room.bright ?? 1));
}

const cube = new THREE.BoxGeometry(1, 1, 1);

/** A piece of furniture. x is right, y is up from the floor, z is to the front. */
export class Item {
  constructor(
    private builder: Builder,
    private matrix: THREE.Matrix4,
    private room: Room | undefined,
  ) {}

  private world(x: number, y: number, z: number, w: number, h: number, d: number): Box {
    const box = new THREE.Box3(
      new THREE.Vector3(x - w / 2, y, z - d / 2),
      new THREE.Vector3(x + w / 2, y + h, z + d / 2),
    ).applyMatrix4(this.matrix);
    return { x0: box.min.x, y0: box.min.y, z0: box.min.z, x1: box.max.x, y1: box.max.y, z1: box.max.z };
  }

  /** x, y (bottom) and z of the part, then its width, height and depth. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, mat: Mat, tilt = 0): this {
    const local = new THREE.Matrix4().makeRotationX(tilt).setPosition(x, y + h / 2, z).scale(new THREE.Vector3(w, h, d));
    this.builder.shape(cube, this.matrix.clone().multiply(local), mat, this.room);
    if (Math.min(w, d) > 0.3 || h * Math.max(w, d) > 0.5) this.builder.shade(this.world(x, y, z, w, h, d));
    return this;
  }

  rod(x: number, y: number, z: number, r: number, h: number, mat: Mat, r2 = r, sides = 12): this {
    return this.add(new THREE.CylinderGeometry(r2, r, h, sides), x, y + h / 2, z, mat);
  }

  ball(x: number, y: number, z: number, r: number, mat: Mat, sy = 1, sz = 1): this {
    return this.add(new THREE.SphereGeometry(r, r < 0.06 ? 6 : 16, r < 0.06 ? 4 : 10).scale(1, sy, sz), x, y, z, mat);
  }

  add(geometry: THREE.BufferGeometry, x: number, y: number, z: number, mat: Mat, rx = 0, ry = 0, rz = 0): this {
    const local = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
    this.builder.shape(geometry, this.matrix.clone().multiply(local), mat, this.room);
    geometry.dispose();
    return this;
  }

  /** A picture that looks to the front. y is its middle. */
  picture(x: number, y: number, z: number, w: number, h: number, mat: Mat): this {
    return this.add(new THREE.PlaneGeometry(w, h), x, y, z, mat);
  }

  /** People cannot walk through this part. */
  solid(w: number, h: number, d: number, x = 0, z = 0, y = 0): this {
    this.builder.block(this.world(x, y, z, w, h, d));
    return this;
  }
}
