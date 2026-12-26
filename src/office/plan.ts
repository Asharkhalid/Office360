import type { Builder } from '../world/builder';
import type { Mat } from '../world/textures';

// The building. All numbers are metres. x goes east (right on the map), z goes south (down on the map),
// and y goes up. The ground floor is y 0. The sizes were estimated from the office photos.

export interface Room {
  id: string;
  /** Shown in the corner of the screen and on the map. */
  name: string;
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  /** Height of the floor, and height of the room. */
  y: number;
  h: number;
  floor: Mat;
  wall: Mat;
  ceiling?: Mat;
  skirting?: Mat;
  /** Wall tiles from the floor up: [top height above the floor, tile]. */
  tiles?: Array<[number, Mat]>;
  /** The dark line in the marble floor, along the walls. */
  band?: Mat;
  /** Lamps on the ceiling: x, z and strength. */
  lights: Array<[number, number, number?]>;
  bright?: number;
  /** Colour of the light: red, green, blue. */
  tint?: [number, number, number];
}

const FLOOR_2 = 3.6;
const ROOF = 7.2;
const cool: [number, number, number] = [0.97, 0.98, 1.03];

export const rooms: Room[] = [
  { id: 'entrance-hall', name: 'Entrance Hall', x0: 5, z0: 9.3, x1: 11, z1: 15, y: 0, h: 3.4, floor: 'marble', wall: 'paint', band: 'band', lights: [[9.4, 12.4, 1.3], [9.2, 14, 1.1], [7, 10.2, 1], [9.8, 10.2, 0.7]] },
  { id: 'main-hall', name: 'Main Hall', x0: 0, z0: 4, x1: 11, z1: 9.3, y: 0, h: 3.4, floor: 'marble', wall: 'paint', band: 'band', lights: [[1.8, 5.6], [4.4, 5.6], [7, 5.6], [9.6, 5.6], [1.8, 8], [4.4, 8], [7, 8], [9.6, 8]] },
  // The end of the main hall, with the kitchen, washroom and meeting room doors around it
  { id: 'main-hall-end', name: 'Main Hall', x0: 0, z0: 1.55, x1: 4, z1: 4, y: 0, h: 3.4, floor: 'marble', wall: 'paint', band: 'band', lights: [[2, 2.8, 1.2]] },
  { id: 'private-office', name: 'Private Office', x0: 11, z0: 8.6, x1: 16.2, z1: 13, y: 0, h: 3.4, floor: 'marbleDark', wall: 'paint', band: 'bandBlack', tint: cool, lights: [[12.5, 9.7], [14.9, 9.7], [12.5, 11.9], [14.9, 11.9]] },
  { id: 'meeting-room', name: 'Meeting Room', x0: 4, z0: 0, x1: 11, z1: 4, y: 0, h: 3.4, floor: 'marbleDark', wall: 'paint', band: 'bandBlack', tint: cool, lights: [[5.4, 1.1], [7.6, 1.1], [9.8, 1.1], [5.4, 3], [7.6, 3], [9.8, 3]] },
  { id: 'washroom-1', name: 'Washroom 1', x0: 1.3, z0: -0.8, x1: 4, z1: 1.55, y: 0, h: 3.4, floor: 'tileGreyLight', wall: 'paint', skirting: 'tileGrey', tiles: [[1.2, 'tileGrey'], [1.5, 'tileBand'], [2.1, 'tileGreyLight']], lights: [[2.6, 0.5, 1.5]] },
  { id: 'kitchen', name: 'Kitchen', x0: -4, z0: -1.3, x1: 0, z1: 3, y: 0, h: 3.4, floor: 'marble', wall: 'paint', band: 'bandBlack', tint: [1.02, 1, 0.96], lights: [[-2, 1.8], [-2, -0.2, 1.2]] },
  { id: 'boys-room', name: "Boys' Room", x0: -4, z0: 3, x1: 0, z1: 9.3, y: 0, h: 3.4, floor: 'marbleDark', wall: 'paint', band: 'bandBlack', tint: cool, lights: [[-2.7, 4.2], [-2.7, 6.2], [-2.7, 8.2], [-1, 5.2], [-1, 7.4]] },
  { id: 'washroom-2', name: 'Washroom 2', x0: -2.8, z0: 12.4, x1: 0, z1: 14.4, y: 0, h: 3.4, floor: 'tileFloral', wall: 'paint', skirting: 'tileFloral', tiles: [[1.2, 'tileFloral'], [2.1, 'tileWhite']], tint: cool, lights: [[-1.3, 13.4, 1.6]] },
  { id: 'girls-room', name: "Girls' Room", x0: 0, z0: 9.3, x1: 5, z1: 15, y: 0, h: 3.4, floor: 'marbleDark', wall: 'paint', band: 'bandBlack', tint: cool, lights: [[1.4, 10.8], [3.6, 10.8], [1.4, 13.4], [3.6, 13.4]] },
  { id: 'upper-floor', name: 'Upper Floor', x0: 5, z0: 7, x1: 11, z1: 15, y: FLOOR_2, h: 3.4, floor: 'marble', wall: 'plasterGreen', ceiling: 'plaster', band: 'bandBlack', lights: [[7.2, 9.3, 1.3], [8.6, 12.5, 1.3], [6.4, 13.6]] },
  { id: 'roof-stairs', name: 'Roof Stairs', x0: 9.55, z0: 10.1, x1: 11, z1: 15, y: ROOF, h: 2.4, floor: 'concrete', wall: 'plasterGreen', ceiling: 'plaster', skirting: 'plasterGreen', lights: [[10.3, 13.6, 1.1]] },
];

/** Places without a ceiling. They are only used for the name in the corner. The first match wins. */
export const outdoorPlaces = [
  { name: 'Terrace', x0: 0, z0: 0, x1: 16.2, z1: 7, y: FLOOR_2 },
  { name: 'Roof', x0: 0, z0: 7, x1: 16.2, z1: 15, y: ROOF },
  { name: 'Front Porch', x0: 7.4, z0: 15, x1: 16.2, z1: 20.2, y: 0 },
  { name: 'Front Porch', x0: 11, z0: 13, x1: 16.2, z1: 15, y: 0 },
  { name: 'Garden', x0: -6.6, z0: -1.5, x1: 7.4, z1: 20.2, y: 0 },
  { name: 'Street', x0: -20, z0: 20.2, x1: 40, z1: 40, y: 0 },
];

export type DoorStyle = 'gate-small' | 'gate-large' | 'front' | 'black' | 'black-glass' | 'washroom' | 'glass' | 'metal' | 'wood';

export interface Door {
  /** Used in the button text: "Open the <name>". */
  name: string;
  style: DoorStyle;
  /** The middle of the door. */
  x: number;
  z: number;
  y?: number;
  /** The direction of the wall that the door is in. */
  wall: 'x' | 'z';
  width: number;
  height: number;
  leaves: 1 | 2;
  /** Set this for a door that stays closed. The text is shown to the visitor. */
  locked?: string;
}

export const doors: Door[] = [
  { name: 'small gate', style: 'gate-small', x: 8.2, z: 20.2, y: -0.15, wall: 'x', width: 1.1, height: 2.1, leaves: 1 },
  { name: 'large gate', style: 'gate-large', x: 11.5, z: 20.2, y: -0.15, wall: 'x', width: 3.6, height: 2.2, leaves: 2 },
  { name: 'front door', style: 'front', x: 9.2, z: 15, wall: 'x', width: 1.5, height: 2.2, leaves: 2 },
  { name: 'private office door', style: 'black-glass', x: 11, z: 11.95, wall: 'z', width: 1.3, height: 2.1, leaves: 2 },
  { name: 'cabin door', style: 'glass', x: 8.75, z: 6.02, wall: 'z', width: 0.9, height: 2.2, leaves: 1 },
  { name: "boys' room door", style: 'black', x: 0, z: 8.35, wall: 'z', width: 0.9, height: 2.1, leaves: 1 },
  { name: "girls' room door", style: 'black', x: 0.95, z: 9.3, wall: 'x', width: 1.2, height: 2.1, leaves: 2 },
  { name: "girls' room door", style: 'black', x: 5, z: 14.38, wall: 'z', width: 0.84, height: 1.96, leaves: 2 },
  { name: 'meeting room door', style: 'black', x: 4, z: 2.75, wall: 'z', width: 1.2, height: 2.1, leaves: 2 },
  { name: 'store room door', style: 'black', x: 11, z: 5.05, wall: 'z', width: 1.3, height: 2.1, leaves: 2, locked: 'The store room is locked.' },
  { name: 'washroom door', style: 'washroom', x: 3.2, z: 1.55, wall: 'x', width: 0.78, height: 2.1, leaves: 1 },
  { name: 'washroom door', style: 'washroom', x: 0, z: 13.2, wall: 'z', width: 0.78, height: 2.1, leaves: 1 },
  { name: 'back door', style: 'black', x: -4, z: 2.3, wall: 'z', width: 0.85, height: 2.1, leaves: 1, locked: 'The back door is locked.' },
  { name: 'terrace door', style: 'metal', x: 8.1, z: 7, y: FLOOR_2, wall: 'x', width: 1, height: 2.2, leaves: 1 },
  { name: 'wooden door', style: 'wood', x: 5, z: 8.7, y: FLOOR_2, wall: 'z', width: 1.3, height: 2.2, leaves: 2, locked: 'This door is locked. The office has not shared photos of this room yet.' },
  { name: 'roof door', style: 'metal', x: 9.55, z: 14.3, y: ROOF, wall: 'z', width: 0.9, height: 2.05, leaves: 1 },
];

interface Opening {
  from: number;
  to: number;
  bottom: number;
  top: number;
}

const byWall = (wall: 'x' | 'z', at: number, y: number): Opening[] =>
  doors
    .filter((d) => d.wall === wall && (wall === 'x' ? d.z : d.x) === at && (d.y ?? 0) === y && !d.style.startsWith('gate') && d.style !== 'glass')
    .map((d) => {
      const middle = wall === 'x' ? d.x : d.z;
      const half = d.width / 2 + 0.07;
      return { from: middle - half, to: middle + half, bottom: 0, top: d.height + 0.07 + transom(d) };
    });

/** The small window above a door. */
export const transom = (d: Door): number => (d.style === 'black' && d.height > 2 ? 0.45 : d.style === 'black-glass' || d.style === 'front' ? 0.4 : 0);

function buildWall(b: Builder, wall: 'x' | 'z', at: number, from: number, to: number, y0: number, y1: number, openings: Opening[] = [], paint: Parameters<Builder['structure']>[1] = paintOf, thick = 0.2): void {
  // Two walls can be on the same line. Each one only gets its own doors and windows.
  const holes = openings.filter((o) => o.from >= from && o.to <= to).sort((a, c) => a.from - c.from);
  const base = Math.abs(y0) < 0.5 ? 0 : y0;
  const piece = (a: number, c: number, lo: number, hi: number) =>
    b.structure(
      wall === 'x'
        ? { x0: a, x1: c, z0: at - thick / 2, z1: at + thick / 2, y0: lo, y1: hi }
        : { z0: a, z1: c, x0: at - thick / 2, x1: at + thick / 2, y0: lo, y1: hi },
      paint,
    );
  let start = from;
  for (const hole of holes) {
    piece(start, hole.from, y0, y1);
    if (hole.bottom > 0) piece(hole.from, hole.to, y0, base + hole.bottom);
    piece(hole.from, hole.to, base + hole.top, y1);
    start = hole.to;
  }
  piece(start, to, y0, y1);
}

/** Chooses the surface for each piece of wall, floor and ceiling. */
export function paintOf(x: number, y: number, z: number, side: 'wall' | 'up' | 'down', room: Room | undefined): Mat {
  if (room) {
    if (side === 'up') return y > room.y + 0.3 ? room.wall : room.floor;
    if (side === 'down') return room.ceiling ?? 'ceiling';
    const height = y - room.y;
    if (height < 0.1) return room.skirting ?? 'skirting';
    return room.tiles?.find(([top]) => height < top)?.[1] ?? room.wall;
  }
  if (side !== 'wall') return 'concrete';
  if (z > 15 && x > 7.4 && x < 11 && y < 3.4) return 'whiteWall';
  if (y > ROOF) return 'plasterCream';
  return 'plaster';
}

interface Window {
  wall: 'x' | 'z';
  at: number;
  middle: number;
  width: number;
  bottom: number;
  top: number;
  y?: number;
  glass?: Mat;
}

const windows: Window[] = [
  { wall: 'z', at: -4, middle: 8.3, width: 1.3, bottom: 0.7, top: 2.3 },
  { wall: 'z', at: -4, middle: 0.5, width: 1.9, bottom: 1.25, top: 2.5, glass: 'glassClear' },
  { wall: 'x', at: 15, middle: 2.9, width: 1.9, bottom: 0.5, top: 2.4 },
  { wall: 'x', at: 0, middle: 6.4, width: 1.9, bottom: 0.7, top: 2.4 },
  { wall: 'x', at: 13, middle: 13.7, width: 1.9, bottom: 0.5, top: 2.3 },
  { wall: 'z', at: 0, middle: 5.7, width: 1.9, bottom: 0.25, top: 2.3 },
  { wall: 'z', at: 11, middle: 13.9, width: 1.3, bottom: 0.7, top: 2.3 },
  { wall: 'x', at: 15, middle: 6.3, width: 1.5, bottom: 1.3, top: 2.7, y: FLOOR_2, glass: 'glassClear' },
  { wall: 'x', at: 15, middle: 2.5, width: 1.9, bottom: 0.7, top: 2.4, y: FLOOR_2 },
  { wall: 'x', at: 15, middle: 13.7, width: 1.9, bottom: 0.7, top: 2.4, y: FLOOR_2 },
];

const windowsIn = (wall: 'x' | 'z', at: number, y = 0): Opening[] =>
  windows
    .filter((w) => w.wall === wall && w.at === at && (w.y ?? 0) === y)
    .map((w) => ({ from: w.middle - w.width / 2, to: w.middle + w.width / 2, bottom: w.bottom, top: w.top }));

export function buildHouse(b: Builder): void {
  const open = (wall: 'x' | 'z', at: number, y = 0) => [...byWall(wall, at, y), ...windowsIn(wall, at, y)];

  // Ground floor
  const floor = (x0: number, x1: number, z0: number, z1: number) => b.structure({ x0, x1, z0, z1, y0: -0.3, y1: 0 }, paintOf);
  floor(0, 11, 0.1, 14.9);
  floor(11, 16.1, 0.1, 12.9);
  floor(-3.9, 0, -1.2, 9.2);
  floor(1.4, 3.9, -0.7, 0.1);
  floor(-2.7, 0, 12.5, 14.3);
  b.structure({ x0: 7.9, x1: 10.5, z0: 14.9, z1: 15.7, y0: -0.3, y1: 0 }, 'stairMarble');
  const G = [-0.3, 3.4] as const;
  // Walls from west to east
  buildWall(b, 'x', -1.3, -4.1, 0.1, ...G);
  buildWall(b, 'x', -0.8, 1.2, 4.1, ...G);
  buildWall(b, 'x', 0, 4, 16.3, ...G, open('x', 0));
  buildWall(b, 'x', 1.55, 0, 4, ...G, open('x', 1.55));
  buildWall(b, 'x', 3, -4.1, 0, ...G);
  buildWall(b, 'x', 4, 4, 16.2, ...G);
  buildWall(b, 'x', 8.6, 11, 16.2, ...G);
  buildWall(b, 'x', 9.3, -4.1, 5, ...G, open('x', 9.3));
  buildWall(b, 'x', 12.4, -2.9, 0, ...G);
  buildWall(b, 'x', 13, 11, 16.3, ...G, open('x', 13));
  buildWall(b, 'x', 14.4, -2.9, 0, ...G);
  buildWall(b, 'x', 15, -0.1, 11.1, ...G, open('x', 15));
  // Walls from north to south
  buildWall(b, 'z', -4, -1.3, 9.3, ...G, open('z', -4));
  buildWall(b, 'z', -2.8, 12.4, 14.4, ...G);
  // The kitchen has an open entrance without a door
  buildWall(b, 'z', 0, -1.3, 15, ...G, [...open('z', 0), { from: 1.65, to: 2.75, bottom: 0, top: 2.5 }]);
  buildWall(b, 'z', 1.3, -0.8, 1.55, ...G);
  buildWall(b, 'z', 4, -0.8, 4.1, ...G, open('z', 4));
  buildWall(b, 'z', 5, 9.3, 15, ...G, open('z', 5));
  buildWall(b, 'z', 11, 0, 15, ...G, open('z', 11));
  buildWall(b, 'z', 16.2, 0, 13, ...G, open('z', 16.2));
  // The store room is not part of the walk. This closes the view behind its door.
  b.structure({ x0: 11.12, x1: 11.2, z0: 4.1, z1: 6, y0: 0, y1: 3.4 }, paintOf);
  // Flat roofs of the kitchen, the boys' room and the washrooms
  b.structure({ x0: -0.1, x1: 4.2, z0: -1.4, z1: -0.1, y0: 3.4, y1: 3.6 }, paintOf);
  b.structure({ x0: -4.2, x1: -0.1, z0: -1.4, z1: 9.5, y0: 3.4, y1: 3.6 }, paintOf);
  b.structure({ x0: -3, x1: -0.1, z0: 12.2, z1: 14.6, y0: 3.4, y1: 3.6 }, paintOf);

  // Floor of the upper level, with a hole for the stairs
  const slab = (x0: number, x1: number, z0: number, z1: number, y1: number) => b.structure({ x0, x1, z0, z1, y0: y1 - 0.2, y1 }, paintOf);
  slab(-0.1, 16.3, -0.1, 11, FLOOR_2);
  slab(6.25, 7.55, 11, 12.24, FLOOR_2);
  slab(-0.1, 5.1, 11, 15.1, FLOOR_2);
  slab(7.55, 16.3, 11, 15.1, FLOOR_2);
  slab(5.1, 7.55, 14.9, 15.1, FLOOR_2);

  // Upper level
  const U = [FLOOR_2, 7] as const;
  buildWall(b, 'x', 7, -0.1, 16.3, ...U, open('x', 7, FLOOR_2));
  buildWall(b, 'x', 15, -0.1, 16.3, ...U, open('x', 15, FLOOR_2));
  buildWall(b, 'z', 0, 7, 15, ...U);
  buildWall(b, 'z', 16.2, 7, 15, ...U);
  buildWall(b, 'z', 5, 7, 15, ...U, open('z', 5, FLOOR_2));
  buildWall(b, 'z', 11, 7, 15, ...U);

  // Roof, with a hole for the roof stairs
  slab(-0.1, 9.65, 6.9, 15.1, ROOF);
  slab(10.9, 16.3, 6.9, 15.1, ROOF);
  slab(9.65, 10.9, 6.9, 10.2, ROOF);
  slab(9.65, 10.9, 14.9, 15.1, ROOF);
  buildWall(b, 'z', 9.55, 10, 15, ROOF, 9.6, open('z', 9.55, ROOF));
  buildWall(b, 'z', 11, 10, 15, ROOF, 9.6);
  buildWall(b, 'x', 10.1, 9.45, 11.1, ROOF, 9.6);
  buildWall(b, 'x', 15, 9.45, 11.1, ROOF, 9.6);
  b.structure({ x0: 9.2, x1: 11.35, z0: 9.8, z1: 15.35, y0: 9.6, y1: 9.75 }, paintOf);

  // Low brick walls around the terrace and the roof
  const brick = () => 'brick' as const;
  const low = (wall: 'x' | 'z', at: number, from: number, to: number, y: number) => buildWall(b, wall, at, from, to, y, y + 1.05, [], brick);
  low('x', 0, -0.1, 16.3, FLOOR_2);
  low('z', 0, 0.1, 6.9, FLOOR_2);
  low('z', 16.2, 0.1, 6.9, FLOOR_2);
  low('x', 7, -0.1, 16.3, ROOF);
  low('x', 15, -0.1, 9.45, ROOF);
  low('x', 15, 11.1, 16.3, ROOF);
  low('z', 0, 7.1, 14.9, ROOF);
  low('z', 16.2, 7.1, 14.9, ROOF);

  buildStairs(b);
  for (const w of windows) buildWindow(b, w);
  for (const d of doors) buildDoorFrame(b, d);
}

function buildStairs(b: Builder): void {
  const marble: Parameters<Builder['structure']>[1] = (_x, _y, _z, side) => (side === 'down' ? 'paint' : 'stairMarble');
  const rise = 0.18;
  const tread = 0.26;
  // First flight goes south along the wall, then a landing, then back north to the upper floor.
  for (let i = 0; i < 12; i++) {
    const top = (i + 1) * rise;
    const z0 = 10.68 + i * tread;
    b.structure({ x0: 5.1, x1: 6.25, z0, z1: z0 + tread, y0: Math.max(0, top - 0.36), y1: top }, marble);
    b.structure({ x0: 5.1, x1: 5.13, z0, z1: z0 + tread, y0: top, y1: top + 0.13 }, 'skirting', false);
  }
  b.structure({ x0: 5.1, x1: 7.5, z0: 13.8, z1: 14.9, y0: 2.14, y1: 2.34 }, marble);
  for (let i = 0; i < 6; i++) {
    const top = 2.34 + (i + 1) * rise;
    const z1 = 13.8 - i * tread;
    b.structure({ x0: 6.25, x1: 7.5, z0: z1 - tread, z1, y0: top - 0.36, y1: top }, marble);
    b.structure({ x0: 7.45, x1: 7.55, z0: z1 - tread, z1, y0: top - 0.4, y1: Math.min(3.4, top + 0.85) }, 'paint');
  }
  b.structure({ x0: 7.45, x1: 7.55, z0: 13.8, z1: 14.9, y0: 2.1, y1: 3.4 }, 'paint');
  // Low walls around the hole in the upper floor
  b.structure({ x0: 7.5, x1: 7.62, z0: 12.24, z1: 14.9, y0: FLOOR_2 - 0.2, y1: FLOOR_2 + 0.95 }, 'paint');
  b.structure({ x0: 5.1, x1: 6.31, z0: 10.9, z1: 11.02, y0: FLOOR_2, y1: FLOOR_2 + 0.95 }, 'paint');
  b.structure({ x0: 6.19, x1: 6.31, z0: 11.02, z1: 12.24, y0: FLOOR_2, y1: FLOOR_2 + 0.95 }, 'paint');
  // Rough stairs to the roof
  for (let i = 0; i < 19; i++) {
    const top = FLOOR_2 + (i + 1) * rise;
    const z0 = 8.6 + i * tread;
    b.structure({ x0: 9.65, x1: 10.9, z0, z1: z0 + tread, y0: Math.max(FLOOR_2, top - 0.42), y1: top }, 'concrete');
  }
  b.structure({ x0: 9.65, x1: 10.9, z0: 13.54, z1: 14.9, y0: ROOF - 0.2, y1: ROOF }, 'concrete');
}

function buildWindow(b: Builder, w: Window): void {
  const item = w.wall === 'x' ? b.item(w.middle, w.at + 0.001, 0, w.y ?? 0) : b.item(w.at + 0.001, w.middle, 90, w.y ?? 0);
  const h = w.top - w.bottom;
  const f = 0.06;
  item
    .box(0, w.bottom, 0, w.width, f, 0.1, 'bronze')
    .box(0, w.top - f, 0, w.width, f, 0.1, 'bronze')
    .box(-w.width / 2 + f / 2, w.bottom, 0, f, h, 0.1, 'bronze')
    .box(w.width / 2 - f / 2, w.bottom, 0, f, h, 0.1, 'bronze')
    .box(0, w.bottom, 0, 0.05, h, 0.07, 'bronze')
    .solid(w.width, h, 0.08, 0, 0, w.bottom);
  item.picture(0, w.bottom + h / 2, 0.01, w.width - 0.1, h - 0.1, w.glass ?? 'glassGreen');
  item.add(planeBack(w.width - 0.1, h - 0.1), 0, w.bottom + h / 2, -0.01, w.glass ?? 'glassGreen', 0, Math.PI, 0);
}

import { PlaneGeometry } from 'three';
const planeBack = (w: number, h: number) => new PlaneGeometry(w, h);

const FRAME: Record<DoorStyle, Mat | null> = {
  'gate-small': null, 'gate-large': null, front: 'doorBlack', black: 'doorBlack', 'black-glass': 'doorBlack', washroom: 'bronze', glass: 'bronze', metal: 'darkSteel', wood: 'pine',
};

function buildDoorFrame(b: Builder, d: Door): void {
  const mat = FRAME[d.style];
  if (!mat) return;
  // Two thin halves, so that each room lights its own side.
  for (const side of [-1, 1]) {
    const depth = d.style === 'glass' ? 0.04 : 0.12;
    const off = side * depth / 2;
    const item = d.wall === 'x' ? b.item(d.x, d.z + off, 0, d.y ?? 0) : b.item(d.x + off, d.z, 90, d.y ?? 0);
    const post = 0.07;
    const top = d.height + transom(d);
    item
      .box(-d.width / 2 - post / 2, 0, 0, post, top + post, depth, mat)
      .box(d.width / 2 + post / 2, 0, 0, post, top + post, depth, mat)
      .box(0, d.height, 0, d.width, 0.06, depth, mat);
    if (transom(d)) {
      item.box(0, top, 0, d.width, post, depth, mat).box(0, d.height, 0, 0.05, transom(d), depth * 0.7, mat);
      item.box(0, d.height + 0.05, -0.0, d.width, transom(d) - 0.05, 0.02, 'glassFrost');
    }
    if (side === 1) item.solid(post, top, 0.24, -d.width / 2 - post / 2).solid(post, top, 0.24, d.width / 2 + post / 2);
  }
}
