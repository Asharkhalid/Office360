/** A block that people cannot walk through. All sizes are in metres. */
export interface Box {
  x0: number;
  y0: number;
  z0: number;
  x1: number;
  y1: number;
  z1: number;
}

/** A door leaf or a slanted wall: a line on the floor. A leaf goes from the hinge to the free end. */
export interface Leaf {
  x: number;
  z: number;
  dx: number;
  dz: number;
  length: number;
  y0: number;
  y1: number;
  /** Half of the thickness. */
  half?: number;
}

export const RADIUS = 0.24;
const STEP_UP = 0.42;
const BODY = 1.78;

/** Where the ray enters the box, from 0 (start) to 1 (end). 1 means that it does not hit. */
export function hitBox(b: Box, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, grow = 0): number {
  let near = 0;
  let far = 1;
  const slab = (o: number, d: number, lo: number, hi: number) => {
    if (Math.abs(d) < 1e-9) return o > lo && o < hi;
    const a = (lo - o) / d;
    const c = (hi - o) / d;
    near = Math.max(near, Math.min(a, c));
    far = Math.min(far, Math.max(a, c));
    return near < far;
  };
  return slab(ox, dx, b.x0 - grow, b.x1 + grow) &&
    slab(oy, dy, b.y0 - grow, b.y1 + grow) &&
    slab(oz, dz, b.z0 - grow, b.z1 + grow)
    ? near
    : 1;
}

export class Physics {
  private cells = new Map<string, Box[]>();

  constructor(
    readonly boxes: Box[],
    readonly leaves: () => Leaf[],
  ) {
    for (const box of boxes) {
      for (let x = Math.floor((box.x0 - 0.5) / 2); x <= Math.floor((box.x1 + 0.5) / 2); x++) {
        for (let z = Math.floor((box.z0 - 0.5) / 2); z <= Math.floor((box.z1 + 0.5) / 2); z++) {
          const key = `${x},${z}`;
          if (!this.cells.has(key)) this.cells.set(key, []);
          this.cells.get(key)!.push(box);
        }
      }
    }
  }

  private near(x: number, z: number): Box[] {
    return this.cells.get(`${Math.floor(x / 2)},${Math.floor(z / 2)}`) ?? [];
  }

  /** The height of the floor, step or slab below the feet. */
  groundAt(x: number, z: number, feet: number): number {
    let ground = -20;
    const r = 0.08;
    for (const b of this.near(x, z)) {
      if (b.y1 <= feet + STEP_UP && b.y1 > ground && x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) ground = b.y1;
    }
    return ground;
  }

  /** Pushes the person out of walls, furniture and doors. */
  resolve(position: { x: number; z: number }, feet: number, withDoors = true): void {
    for (let pass = 0; pass < 4; pass++) {
      let moved = false;
      for (const b of this.near(position.x, position.z)) {
        if (b.y1 <= feet + STEP_UP || b.y0 >= feet + BODY) continue;
        const cx = Math.max(b.x0, Math.min(b.x1, position.x));
        const cz = Math.max(b.z0, Math.min(b.z1, position.z));
        const dx = position.x - cx;
        const dz = position.z - cz;
        const d = Math.hypot(dx, dz);
        if (d >= RADIUS) continue;
        moved = true;
        if (d > 1e-6) {
          position.x = cx + (dx / d) * RADIUS;
          position.z = cz + (dz / d) * RADIUS;
        } else {
          // The middle of the person is inside the box: leave by the nearest side.
          const sides = [position.x - b.x0, b.x1 - position.x, position.z - b.z0, b.z1 - position.z];
          const side = sides.indexOf(Math.min(...sides));
          if (side === 0) position.x = b.x0 - RADIUS;
          else if (side === 1) position.x = b.x1 + RADIUS;
          else if (side === 2) position.z = b.z0 - RADIUS;
          else position.z = b.z1 + RADIUS;
        }
      }
      if (withDoors) {
        for (const leaf of this.leaves()) {
          if (leaf.y1 <= feet + STEP_UP || leaf.y0 >= feet + BODY) continue;
          const reach = RADIUS + (leaf.half ?? 0.03);
          const along = Math.max(0, Math.min(leaf.length, (position.x - leaf.x) * leaf.dx + (position.z - leaf.z) * leaf.dz));
          const dx = position.x - leaf.x - leaf.dx * along;
          const dz = position.z - leaf.z - leaf.dz * along;
          const d = Math.hypot(dx, dz);
          if (d >= reach || d < 1e-6) continue;
          moved = true;
          position.x += (dx / d) * (reach - d);
          position.z += (dz / d) * (reach - d);
        }
      }
      if (!moved) return;
    }
  }

  /** How far the camera can go back, from 0 to 1, before it reaches a wall or a door. */
  clearView(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number): number {
    let free = 1;
    for (const b of this.boxes) {
      // Low furniture may stand between the camera and the person.
      if (b.y1 - oy < -0.1 && b.y1 - b.y0 > 0.3 && b.x1 - b.x0 < 6 && b.z1 - b.z0 < 6) continue;
      free = Math.min(free, hitBox(b, ox, oy, oz, dx, dy, dz, 0.12));
    }
    for (const leaf of this.leaves()) {
      // In the leaf's own directions: u along the leaf, v through it.
      const u = (ox - leaf.x) * leaf.dx + (oz - leaf.z) * leaf.dz;
      const v = -(ox - leaf.x) * leaf.dz + (oz - leaf.z) * leaf.dx;
      const box = { x0: 0, x1: leaf.length, y0: leaf.y0, y1: leaf.y1, z0: -(leaf.half ?? 0.03), z1: leaf.half ?? 0.03 };
      free = Math.min(free, hitBox(box, u, oy, v, dx * leaf.dx + dz * leaf.dz, dy, -dx * leaf.dz + dz * leaf.dx, 0.1));
    }
    return free;
  }
}
