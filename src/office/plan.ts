import { BoxGeometry, Matrix4, PlaneGeometry } from 'three';
import type { Builder, Item } from '../world/builder';
import { patternSize, type Mat } from '../world/textures';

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

/** The street is lower than the yard: steps go up to the small gate, and a slope to the large gate. */
export const STREET = -0.8;
export const FLOOR_2 = 3.6;
export const ROOF = 7.2;
const cool: [number, number, number] = [0.97, 0.98, 1.03];

export const rooms: Room[] = [
  { id: 'entrance-hall', name: 'Entrance Hall', x0: 5, z0: 9.3, x1: 11, z1: 15, y: 0, h: 3.4, floor: 'marble', wall: 'paint', band: 'band', lights: [[9.4, 12.4, 1.3], [9.2, 14, 1.1], [7, 10.2, 1], [9.8, 10.2, 0.7]] },
  { id: 'main-hall', name: 'Main Hall', x0: 0, z0: 4, x1: 11, z1: 9.3, y: 0, h: 3.4, floor: 'marble', wall: 'paint', band: 'band', lights: [[1.8, 5.6], [4.4, 5.6], [7, 5.6], [9.6, 5.6], [1.8, 8], [4.4, 8], [7, 8], [9.6, 8]] },
  // The end of the main hall, with the kitchen, washroom and meeting room doors around it
  { id: 'main-hall-end', name: 'Main Hall', x0: 0, z0: 2.2, x1: 3, z1: 4, y: 0, h: 3.4, floor: 'marble', wall: 'paint', band: 'band', lights: [[1.9, 3.2, 1.2]] },
  { id: 'private-office', name: 'Private Office', x0: 11, z0: 8.6, x1: 16.2, z1: 13, y: 0, h: 3.4, floor: 'marbleDark', wall: 'paint', band: 'bandBlack', tint: cool, lights: [[12.5, 9.7], [14.9, 9.7], [12.5, 11.9], [14.9, 11.9]] },
  { id: 'meeting-room', name: 'Meeting Room', x0: 3, z0: 0, x1: 11, z1: 4, y: 0, h: 3.4, floor: 'marbleDark', wall: 'paint', band: 'bandBlack', tint: cool, lights: [[4.9, 1.1], [7.1, 1.1], [9.5, 1.1], [4.9, 3], [7.1, 3], [9.5, 3]] },
  { id: 'washroom-1', name: 'Washroom 1', x0: 0.8, z0: -0.15, x1: 3, z1: 2.2, y: 0, h: 2.6, floor: 'tileGreyLight', wall: 'paint', skirting: 'tileGrey', tiles: [[1.2, 'tileGrey'], [1.5, 'tileBand'], [2.1, 'tileGreyLight']], lights: [[1.9, 1.1, 1.5]] },
  { id: 'kitchen', name: 'Kitchen', x0: -4, z0: -1.3, x1: 0.8, z1: 3, y: 0, h: 3.4, floor: 'marble', wall: 'paint', band: 'bandBlack', tint: [1.02, 1, 0.96], lights: [[-2, 1.8], [-2, -0.2, 1.2]] },
  { id: 'boys-room', name: "Boys' Room", x0: -4, z0: 3, x1: 0, z1: 13.2, y: 0, h: 3.4, floor: 'marbleDark', wall: 'paint', band: 'bandBlack', tint: cool, lights: [[-2.7, 4.2], [-2.7, 6.2], [-2.7, 8.2], [-2.7, 10.2], [-2.7, 12.2], [-1, 5.2], [-1, 7.4], [-1, 9.6], [-1, 11.8]] },
  { id: 'washroom-2', name: 'Washroom 2', x0: -2.8, z0: 13.2, x1: 0, z1: 15.2, y: 0, h: 3.4, floor: 'tileFloral', wall: 'paint', skirting: 'tileFloral', tiles: [[1.2, 'tileFloral'], [2.1, 'tileWhite']], tint: cool, lights: [[-1.3, 14.2, 1.6]] },
  { id: 'girls-room', name: "Girls' Room", x0: 0, z0: 9.3, x1: 5, z1: 15, y: 0, h: 3.4, floor: 'marbleDark', wall: 'paint', band: 'bandBlack', tint: cool, lights: [[1.4, 10.8], [3.6, 10.8], [1.4, 13.4], [3.6, 13.4]] },
  { id: 'upper-floor', name: 'Upper Floor', x0: 5, z0: 7, x1: 8, z1: 15, y: FLOOR_2, h: 3.4, floor: 'marble', wall: 'plasterGreen', ceiling: 'plaster', band: 'bandBlack', lights: [[6.9, 8.7, 1.3], [7.1, 12.4, 1.2]] },
  { id: 'roof-stairs', name: 'Roof Stairs', x0: 5, z0: 11.5, x1: 8, z1: 15, y: ROOF, h: 2.3, floor: 'concrete', wall: 'plasterGreen', ceiling: 'plaster', skirting: 'plasterGreen', lights: [[7.3, 12.7, 1.4]] },
];

/** The dark space above the washroom. It is open to the main hall, but nobody can go there. */
export const loft: Room = { id: 'loft', name: 'Main Hall', x0: 0.8, z0: -0.15, x1: 3, z1: 2.2, y: 2.7, h: 0.7, floor: 'concrete', wall: 'paint', skirting: 'paint', lights: [] };

/** Places without a ceiling. They are only used for the name in the corner. The first match wins. */
export const outdoorPlaces = [
  { name: 'Terrace', x0: 0, z0: 0, x1: 16.2, z1: 7, y: FLOOR_2 },
  { name: 'Terrace', x0: 8, z0: 7, x1: 16.2, z1: 15, y: FLOOR_2 },
  { name: 'Terrace', x0: 11, z0: 15, x1: 16.2, z1: 19.2, y: FLOOR_2 },
  { name: 'Terrace', x0: -4, z0: -1.3, x1: 0, z1: 11.3, y: FLOOR_2 },
  { name: 'Terrace', x0: 0, z0: -1.3, x1: 4.1, z1: 0, y: FLOOR_2 },
  { name: 'Roof', x0: 0, z0: 7, x1: 8, z1: 15, y: ROOF },
  { name: 'Front Porch', x0: 7.4, z0: 15, x1: 16.2, z1: 20.2, y: 0 },
  { name: 'Front Porch', x0: 11, z0: 13, x1: 16.2, z1: 15, y: 0 },
  { name: 'Garden', x0: -6.6, z0: -1.5, x1: 7.4, z1: 20.2, y: 0 },
  { name: 'Street', x0: -20, z0: 20.2, x1: 40, z1: 40, y: 0 },
];

type Corner = readonly [x: number, z: number];

// The end of the main hall has slanted walls: the meeting room door, the kitchen entrance and the bent green window.
const MEETING_NORTH: Corner = [3, 2.4];
const MEETING_SOUTH: Corner = [3.8, 4]; // The door looks to the corner of the green window.
const KITCHEN_NORTH: Corner = [0.8, 2.1];
const KITCHEN_CORNER: Corner = [-0.8, 3];
const WINDOW_SOUTH: Corner = [0, 4.6];

/** The parts of the main hall that lie behind the slanted walls, inside the square of another room. */
export const hallCorners: [Corner, Corner, Corner][] = [
  [MEETING_NORTH, MEETING_SOUTH, [3, 4]],
  [KITCHEN_CORNER, KITCHEN_NORTH, [0.8, 3]],
  [KITCHEN_CORNER, [0, 3], WINDOW_SOUTH],
];

/** The open entrance of the kitchen, for the map. */
export const kitchenEntrance = { x: -0.168, z: 2.645, width: 1.25, turn: angle(KITCHEN_CORNER, KITCHEN_NORTH) };

/** The main hall, if this place on the ground floor is in one of its slanted corners. */
export function cornerRoom(x: number, z: number): Room | undefined {
  const inside = hallCorners.some((corner) => {
    const sides = corner.map(([ax, az], i) => {
      const [bx, bz] = corner[(i + 1) % 3]!;
      return (bx - ax) * (z - az) - (bz - az) * (x - ax);
    });
    return sides.every((s) => s >= 0) || sides.every((s) => s <= 0);
  });
  return inside ? rooms.find((r) => r.id === 'main-hall-end') : undefined;
}

export type DoorStyle = 'gate-small' | 'gate-large' | 'gate-plain' | 'front' | 'black' | 'black-glass' | 'washroom' | 'glass' | 'metal' | 'wood';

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
  /** For a door in a slanted wall: its direction in degrees. 0 is the same as wall 'x', 90 the same as wall 'z'. */
  slant?: number;
  width: number;
  height: number;
  leaves: 1 | 2;
  /** For a door that slides along the wall: -1 to the left on the map (or up), 1 to the right (or down). */
  slide?: -1 | 1;
  /** Set this for a door that stays closed. The text is shown to the visitor. */
  locked?: string;
}

export const doorTurn = (d: Door): number => d.slant ?? (d.wall === 'x' ? 0 : 90);

export const doors: Door[] = [
  { name: 'small gate', style: 'gate-small', x: 8.2, z: 20.2, y: -0.15, wall: 'x', width: 1.1, height: 2.1, leaves: 1 },
  { name: 'large gate', style: 'gate-large', x: 11.5, z: 20.2, y: -0.15, wall: 'x', width: 3.6, height: 2.2, leaves: 2 },
  { name: 'exit gate', style: 'gate-plain', x: -5.55, z: 20.2, y: -0.15, wall: 'x', width: 1.1, height: 2.1, leaves: 1 },
  { name: 'front door', style: 'front', x: 9.2, z: 15, wall: 'x', width: 1.5, height: 2.2, leaves: 2 },
  { name: 'private office door', style: 'black-glass', x: 11, z: 11.95, wall: 'z', width: 1.3, height: 2.1, leaves: 2 },
  { name: 'cabin door', style: 'glass', x: 10.33, z: 6.6, wall: 'x', width: 1, height: 2.2, leaves: 1, slide: -1 },
  { name: "boys' room door", style: 'black', x: 0, z: 8.35, wall: 'z', width: 0.9, height: 2.1, leaves: 1 },
  { name: "girls' room door", style: 'black', x: 0.95, z: 9.3, wall: 'x', width: 1.2, height: 2.1, leaves: 2 },
  { name: "girls' room door", style: 'black', x: 5, z: 14.38, wall: 'z', width: 0.84, height: 1.96, leaves: 2 },
  { name: 'meeting room door', style: 'black', x: 3.353, z: 3.106, wall: 'z', slant: angle(MEETING_NORTH, MEETING_SOUTH), width: 1.2, height: 2.1, leaves: 2 },
  { name: 'store room door', style: 'black', x: 11, z: 5.05, wall: 'z', width: 1.3, height: 2.1, leaves: 2, locked: 'The store room is locked.' },
  { name: 'washroom door', style: 'washroom', x: 2.43, z: 2.2, wall: 'x', width: 0.78, height: 2.1, leaves: 1 },
  { name: 'washroom door', style: 'washroom', x: 0, z: 14, wall: 'z', width: 0.78, height: 2.1, leaves: 1 },
  { name: 'back door', style: 'black', x: -4, z: 2.3, wall: 'z', width: 0.85, height: 2.1, leaves: 1 },
  { name: 'terrace door', style: 'metal', x: 8, z: 10.9, y: FLOOR_2, wall: 'z', width: 1, height: 2.3, leaves: 1 },
  { name: 'wooden door', style: 'wood', x: 5, z: 7.95, y: FLOOR_2, wall: 'z', width: 1.3, height: 2.2, leaves: 2, locked: 'This door is locked. The office has not shared photos of this room yet.' },
  { name: 'roof door', style: 'metal', x: 7.25, z: 11.5, y: ROOF, wall: 'x', width: 1, height: 2.05, leaves: 1 },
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
    // No skirting where the wall goes down to the stairs
    const stairs = room.id === 'upper-floor' && ((x < 6.3 && z > 11) || (x < 7.6 && z > 13.2));
    if (height < 0.1) return stairs ? room.wall : (room.skirting ?? 'skirting');
    return room.tiles?.find(([top]) => height < top)?.[1] ?? room.wall;
  }
  if (side !== 'wall') return 'concrete';
  if (z > 15 && x > 6.6 && x < 11 && y < 3.4) return 'whiteWall';
  return 'cement';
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
  { wall: 'z', at: -4, middle: 12.45, width: 1.1, bottom: 0.7, top: 2.3 },
  { wall: 'x', at: 13.2, middle: -3.44, width: 0.9, bottom: 0.7, top: 2.3 },
  { wall: 'z', at: -4, middle: 0.5, width: 1.9, bottom: 1.25, top: 2.5, glass: 'glassClear' },
  { wall: 'x', at: 15, middle: 2.9, width: 1.9, bottom: 0.5, top: 2.4 },
  { wall: 'x', at: 0, middle: 6.4, width: 1.9, bottom: 0.7, top: 2.4 },
  { wall: 'x', at: 13, middle: 13.7, width: 1.9, bottom: 0.5, top: 2.3 },
  { wall: 'z', at: 0, middle: 5.49, width: 1.7, bottom: 0.25, top: 2.3 },
  { wall: 'z', at: 11, middle: 13.9, width: 1.3, bottom: 0.7, top: 2.3 },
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
  floor(-3.9, 0, -1.2, 13.1);
  floor(0.9, 2.9, -0.05, 0.1);
  floor(0, 0.8, -1.2, 0.1);
  floor(-2.7, 0, 13.3, 15.1);
  b.structure({ x0: 7.9, x1: 10.5, z0: 14.9, z1: 15.7, y0: -0.3, y1: 0 }, 'stairMarble');
  const G = [-0.3, 3.4] as const;
  // Walls from west to east
  buildWall(b, 'x', -1.3, -4.1, 0.9, ...G);
  // A small open window, high in the washroom
  buildWall(b, 'x', -0.15, 0.8, 3.1, ...G, [{ from: 1.45, to: 2, bottom: 2.12, top: 2.5 }]);
  buildWall(b, 'x', 0, 3, 16.3, ...G, open('x', 0));
  // The wall of the washroom does not reach the ceiling of the hall.
  buildWall(b, 'x', 2.2, 0.66, 0.9, ...G);
  buildWall(b, 'x', 2.2, 0.9, 2.9, -0.3, 2.7, open('x', 2.2));
  buildWall(b, 'x', 2.2, 2.9, 3, ...G);
  b.structure({ x0: 0.9, x1: 2.9, z0: -0.05, z1: 2.1, y0: 2.6, y1: 2.7 }, paintOf);
  buildWall(b, 'x', 3, -4.1, KITCHEN_CORNER[0], ...G);
  buildWall(b, 'x', 4, 3.73, 16.2, ...G);
  buildWall(b, 'x', 8.6, 11, 16.2, ...G);
  buildWall(b, 'x', 9.3, 0, 5, ...G, open('x', 9.3));
  buildWall(b, 'x', 13.2, -4.1, 0, ...G, open('x', 13.2));
  buildWall(b, 'x', 13, 11, 16.3, ...G, open('x', 13));
  buildWall(b, 'x', 15.2, -2.9, 0, ...G);
  buildWall(b, 'x', 15, -0.1, 11.1, ...G, open('x', 15));
  // Walls from north to south
  buildWall(b, 'z', -4, -1.3, 13.3, ...G, open('z', -4));
  buildWall(b, 'z', -2.8, 13.2, 15.2, ...G);
  buildWall(b, 'z', KITCHEN_NORTH[0], -1.3, KITCHEN_NORTH[1], ...G);
  buildWall(b, 'z', 0, 4.57, 15, ...G, open('z', 0));
  buildWall(b, 'z', 3, -0.15, 2.42, ...G);
  buildSlantedWalls(b);
  buildWall(b, 'z', 5, 9.3, 15, ...G, open('z', 5));
  // Next to the cabin: a shallow niche for the banner, and a narrow one on each side
  const niches: Opening[] = [[6.76, 6.99], [7.14, 8.06], [8.21, 8.44]].map(([from, to]) => ({ from: from!, to: to!, bottom: 0.95, top: 2.55 }));
  buildWall(b, 'z', 11, 0, 15, ...G, [...open('z', 11), ...niches]);
  for (const n of niches) b.structure({ x0: 10.98, x1: 11.1, z0: n.from, z1: n.to, y0: n.bottom, y1: n.top }, paintOf);
  buildWall(b, 'z', 16.2, 0, 13, ...G, open('z', 16.2));
  // The store room is not part of the walk. This closes the view behind its door.
  b.structure({ x0: 11.12, x1: 11.2, z0: 4.1, z1: 6, y0: 0, y1: 3.4 }, paintOf);
  // Flat roofs of the kitchen, the boys' room and the washrooms
  b.structure({ x0: -0.1, x1: 4.2, z0: -1.4, z1: -0.1, y0: 3.4, y1: 3.6 }, paintOf);
  b.structure({ x0: -4.2, x1: -0.1, z0: -1.4, z1: 13.4, y0: 3.4, y1: 3.6 }, paintOf);
  b.structure({ x0: -2.9, x1: -0.1, z0: 13.4, z1: 15.3, y0: 3.4, y1: 3.6 }, paintOf);

  // Floor of the upper level, with a hole for the stairs
  const slab = (x0: number, x1: number, z0: number, z1: number, y1: number) => b.structure({ x0, x1, z0, z1, y0: y1 - 0.2, y1 }, paintOf);
  slab(-0.1, 16.3, -0.1, 11, FLOOR_2);
  slab(6.25, 7.55, 11, 13.25, FLOOR_2);
  slab(-0.1, 5.1, 11, 15.1, FLOOR_2);
  slab(7.55, 16.3, 11, 15.1, FLOOR_2);
  slab(5.1, 7.55, 14.9, 15.1, FLOOR_2);
  // Behind the hall, the wall comes forward to the stairs.
  b.structure({ x0: 7.55, x1: 7.95, z0: 13.25, z1: 14.95, y0: FLOOR_2, y1: 7 }, paintOf);

  // Upper level
  const U = [FLOOR_2, 7] as const;
  // A small hole in the north wall, half closed with bricks
  buildWall(b, 'x', 7, -0.1, 8.1, ...U, [{ from: 5.25, to: 5.65, bottom: 2.5, top: 2.95 }]);
  b.structure({ x0: 5.25, x1: 5.65, z0: 6.95, z1: 7.03, y0: FLOOR_2 + 2.5, y1: FLOOR_2 + 2.83 }, 'brick', false);
  const tall = { from: 5.75, to: 6.95 };
  buildWall(b, 'x', 15, -0.1, 8.1, ...U, [{ ...tall, bottom: 0.65, top: 3.4 }]);
  buildWall(b, 'z', 0, 7, 15, ...U);
  buildWall(b, 'z', 5, 7, 15, ...U, open('z', 5, FLOOR_2));
  // The exit door is in the same wall as the side of the stairs.
  buildWall(b, 'z', 8, 7, 15, ...U, open('z', 8, FLOOR_2));

  // Roof, with a hole for the roof stairs
  slab(-0.1, 5.1, 6.9, 15.1, ROOF);
  slab(5.1, 7.55, 6.9, 11.6, ROOF);
  slab(6.25, 7.55, 11.6, 13.5, ROOF);
  slab(7.55, 8.1, 6.9, 15.1, ROOF);
  for (const [x0, x1] of [[5.1, tall.from], [tall.to, 7.55]] as const) slab(x0, x1, 14.9, 15.1, ROOF);
  // The room above the stairs. Its west part is lower.
  const [head, part] = [9.6, 8.7];
  buildWall(b, 'z', 5, 11.4, 15.1, ROOF, part);
  buildWall(b, 'x', 11.5, 4.9, 6.6, ROOF, part);
  buildWall(b, 'x', 11.5, 6.6, 8.1, ROOF, head, open('x', 11.5, ROOF));
  buildWall(b, 'x', 15, 4.9, 6.6, ROOF, part, [{ from: tall.from, to: 6.6, bottom: 0, top: 1.2 }]);
  buildWall(b, 'x', 15, 6.6, 8.1, ROOF, head, [{ from: 6.6, to: tall.to, bottom: 0, top: 1.2 }]);
  buildWall(b, 'z', 8, 11.6, 14.9, ROOF, head);
  b.structure({ x0: 6.6, x1: 6.7, z0: 11.4, z1: 15.1, y0: part - 0.05, y1: head }, paintOf);
  b.structure({ x0: 4.85, x1: 6.6, z0: 11.35, z1: 15.15, y0: part - 0.05, y1: part + 0.08 }, (_x, _y, _z, side) => (side === 'down' ? 'plaster' : 'cementDark'));
  b.structure({ x0: 6.6, x1: 8.1, z0: 11.4, z1: 15.1, y0: head - 0.15, y1: head }, paintOf);

  // Low brick walls around the terrace and the roof
  const brick = () => 'brick' as const;
  const low = (wall: 'x' | 'z', at: number, from: number, to: number, y: number) => buildWall(b, wall, at, from, to, y, y + 1.05, [], brick);
  // The terrace goes around the upper rooms, also over the kitchen and the boys' room.
  low('z', -4, -1.4, 11.4, FLOOR_2);
  low('x', -1.3, -3.9, 4.2, FLOOR_2);
  low('z', 4.1, -1.2, 0.1, FLOOR_2);
  low('x', 0, 4.2, 15.2, FLOOR_2);
  low('x', 0, 15.75, 16.3, FLOOR_2);
  // One low piece in the corner
  buildWall(b, 'x', 0, 15.2, 15.75, FLOOR_2, FLOOR_2 + 0.45, [], brick);
  b.block({ x0: 15.2, x1: 15.75, z0: -0.1, z1: 0.1, y0: FLOOR_2, y1: FLOOR_2 + 1.05 });
  low('z', 16.2, 0.1, 15.1, FLOOR_2);
  buildWall(b, 'x', 11.3, -3.9, -2.9, FLOOR_2, FLOOR_2 + 1.05);
  // The roof has a small edge of plaster. Nobody can step over it.
  for (const [wall, at, from, to] of [['x', 7, -0.1, 8.1], ['z', 0, 7.1, 11.35], ['z', 8, 7.1, 11.4]] as const) {
    buildWall(b, wall, at, from, to, ROOF, ROOF + 0.4);
    b.block(wall === 'x' ? { x0: from, x1: to, z0: at - 0.1, z1: at + 0.1, y0: ROOF, y1: ROOF + 1.05 } : { x0: at - 0.1, x1: at + 0.1, z0: from, z1: to, y0: ROOF, y1: ROOF + 1.05 });
  }
  buildWall(b, 'x', 15, -0.1, 4.9, ROOF, ROOF + 0.8);
  b.structure({ x0: -0.1, x1: 4.9, z0: 14.85, z1: 15.16, y0: ROOF + 0.8, y1: ROOF + 0.87 }, 'cementDark');

  buildStairs(b);
  for (const w of windows) buildWindow(b, w);
  // The tall window at the stairs has a picture of the street behind it.
  b.quad([[7, 4.2, 15.07], [5.7, 4.2, 15.07], [5.7, 8.45, 15.07], [7, 8.45, 15.07]], [0, 0, -1], 'windowView', rooms.find((r) => r.id === 'upper-floor'), [[0, 0], [1, 0], [1, 1], [0, 1]]);
  for (const d of doors) buildDoorFrame(b, d);
}

function angle([ax, az]: Corner, [bx, bz]: Corner): number {
  return (Math.atan2(bz - az, bx - ax) * 180) / Math.PI;
}

/**
 * A wall from one corner to another, in any direction. The main hall is on the side that the wall "looks" to.
 * `more` makes the two ends a little longer, so that they meet the next wall.
 */
function slantedWall(b: Builder, from: Corner, to: Corner, holes: Opening[], more: [number, number]): void {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [ux, uz] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const [top, half] = [3.4, 0.1];
  type P = [number, number, number];
  const at = (t: number, y: number, off: number): P => [from[0] + ux * t - uz * off, y, from[1] + uz * t + ux * off];
  const hall = rooms.find((r) => r.id === 'main-hall-end')!;
  const behind = b.roomAt(...at(length / 2, 1, -0.3))!;
  const face = (corners: P[], normal: P, room: Room, mat: Mat, uv: number[][]) => {
    // The corners must go the right way round to be visible from the front.
    const [p, q, r] = corners as [P, P, P];
    const [a, c] = [q.map((v, i) => v - p[i]!), r.map((v, i) => v - p[i]!)] as [P, P];
    const front = (a[1] * c[2] - a[2] * c[1]) * normal[0] + (a[2] * c[0] - a[0] * c[2]) * normal[1] + (a[0] * c[1] - a[1] * c[0]) * normal[2];
    b.quad(front < 0 ? [...corners].reverse() : corners, normal, mat, room, front < 0 ? [...uv].reverse() : uv);
  };
  const steps = (a: number, c: number, also: number[]) => {
    const all = new Set([a, c, ...also]);
    for (let v = Math.ceil(a * 2) / 2; v < c; v += 0.5) all.add(v);
    return [...all].filter((v) => v >= a && v <= c).sort((x, y) => x - y);
  };
  const panel = (t0: number, t1: number, y0: number, y1: number) => {
    if (t1 - t0 < 0.001 || y1 - y0 < 0.001) return;
    const [ts, ys] = [steps(t0, t1, []), steps(y0, y1, [0.1])];
    for (const side of [1, -1]) {
      const room = side > 0 ? hall : behind;
      for (let i = 0; i + 1 < ts.length; i++) {
        for (let j = 0; j + 1 < ys.length; j++) {
          const [a, c, lo, hi] = [ts[i]!, ts[i + 1]!, ys[j]!, ys[j + 1]!];
          const mat = paintOf(0, (lo + hi) / 2, 0, 'wall', room);
          face([at(a, lo, side * half), at(c, lo, side * half), at(c, hi, side * half), at(a, hi, side * half)], [-uz * side, 0, ux * side], room, mat, [[a, lo], [c, lo], [c, hi], [a, hi]]);
        }
      }
    }
    const [x, , z] = at(t0, 0, 0);
    b.slants.push({ x, z, dx: ux, dz: uz, length: t1 - t0, y0, y1, half });
  };
  let start = -more[0];
  for (const h of holes) {
    panel(start, h.from, 0, top);
    panel(h.from, h.to, 0, h.bottom);
    panel(h.from, h.to, h.top, top);
    // The inside of the opening: left, right, top and bottom
    const uv = [[0, h.bottom], [0.2, h.bottom], [0.2, h.top], [0, h.top]];
    for (const [t, way] of [[h.from, 1], [h.to, -1]] as const) face([at(t, h.bottom, -half), at(t, h.bottom, half), at(t, h.top, half), at(t, h.top, -half)], [ux * way, 0, uz * way], hall, hall.wall, uv);
    for (const [y, way] of [[h.top, -1], [h.bottom, 1]] as const) {
      if (y > 0) face([at(h.from, y, -half), at(h.to, y, -half), at(h.to, y, half), at(h.from, y, half)], [0, way, 0], hall, hall.wall, [[0, 0], [1, 0], [1, 0.2], [0, 0.2]]);
    }
    start = h.to;
  }
  panel(start, length + more[1], 0, top);
}

function buildSlantedWalls(b: Builder): void {
  const meeting = doors.find((d) => d.name === 'meeting room door')!;
  const middle = Math.hypot(meeting.x - MEETING_NORTH[0], meeting.z - MEETING_NORTH[1]);
  const half = meeting.width / 2 + 0.07;
  slantedWall(b, MEETING_NORTH, MEETING_SOUTH, [{ from: middle - half, to: middle + half, bottom: 0, top: meeting.height + 0.07 + transom(meeting) }], [0.024, 0.062]);
  // The kitchen has an open entrance without a door
  slantedWall(b, KITCHEN_CORNER, KITCHEN_NORTH, [{ from: 0.1, to: 1.35, bottom: 0, top: 2.5 }], [0, 0.04]);
  // The green window goes around the corner: this is its slanted half.
  const pane = { from: 0.05, to: 1.6, bottom: 0.25, top: 2.3 };
  slantedWall(b, WINDOW_SOUTH, KITCHEN_CORNER, [pane], [0.025, 0]);
  // The narrow end of the wall between the window and the kitchen
  slantedWall(b, [-0.75, 3.1], [-0.75, 2.94], [], [0, 0]);

  const turn = angle(WINDOW_SOUTH, KITCHEN_CORNER);
  const way = (turn * Math.PI) / 180;
  const t = (pane.from + pane.to) / 2;
  windowParts(b.item(WINDOW_SOUTH[0] + Math.cos(way) * t, WINDOW_SOUTH[1] + Math.sin(way) * t, turn, 0), pane.to - pane.from, pane.bottom, pane.top, 'glassGreen');
  // The post in the corner has one half along each wall.
  b.item(...WINDOW_SOUTH, turn, 0).box(0.012, pane.bottom, 0, 0.084, pane.top - pane.bottom, 0.21, 'bronze');
  b.item(...WINDOW_SOUTH, 90, 0).box(0.007, pane.bottom, 0, 0.075, pane.top - pane.bottom, 0.21, 'bronze');

  // Floor and ceiling of the hall in the corners, over those of the other rooms. The ceiling is as low as its raised edge.
  const hall = rooms.find((r) => r.id === 'main-hall-end')!;
  // Strips that close the ceiling where the straight walls would be
  for (const [x0, x1, z0, z1] of [[2.88, 3.73, 3.88, 4.12], [2.88, 3.12, 2.44, 3.88], [-0.12, 0.12, 3.12, 4.57], [-0.66, 0.12, 2.88, 3.12]] as const) {
    const at = new Matrix4().makeTranslation((x0 + x1) / 2, 3.35, (z0 + z1) / 2);
    b.shape(new BoxGeometry(x1 - x0, 0.088, z1 - z0, 6, 1, 6), at, 'ceiling', hall);
  }
  const parts = 6;
  for (const corners of hallCorners) {
    // A little larger than the corner, so no edge of the other floor is visible
    const [cx, cz] = [0, 1].map((i) => (corners[0][i]! + corners[1][i]! + corners[2][i]!) / 3) as [number, number];
    const larger = ([x, z]: Corner): Corner => [cx + (x - cx) * 1.04, cz + (z - cz) * 1.04];
    const [p, q, r] = [larger(corners[0]), larger(corners[1]), larger(corners[2])];
    const clockwise = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0;
    const point = (i: number, j: number, y: number): [number, number, number] => [p[0] + ((q[0] - p[0]) * i + (r[0] - p[0]) * j) / parts, y, p[1] + ((q[1] - p[1]) * i + (r[1] - p[1]) * j) / parts];
    for (const [y, up, mat] of [[0.008, 1, hall.floor], [3.305, -1, 'ceiling']] as const) {
      const piece = (...corners: [number, number, number][]) => {
        if (clockwise === up > 0) corners.reverse();
        corners.push(corners[2]!);
        const size = patternSize(mat);
        b.quad(corners, [0, up, 0], mat, hall, corners.map((c) => [c[0] / size, c[2] / size]));
      };
      for (let i = 0; i < parts; i++) {
        for (let j = 0; i + j < parts; j++) {
          piece(point(i, j, y), point(i + 1, j, y), point(i, j + 1, y));
          if (i + j < parts - 1) piece(point(i + 1, j, y), point(i + 1, j + 1, y), point(i, j + 1, y));
        }
      }
    }
  }
}

function buildStairs(b: Builder): void {
  const marble: Parameters<Builder['structure']>[1] = (_x, _y, _z, side) => (side === 'down' ? 'paint' : 'stairMarble');
  const rise = 0.18;
  const tread = 0.275;
  // The first flight starts at the corner of the main hall and goes south along the wall.
  // Then a landing, one step east to the next landing, and a few steps back north to the upper floor.
  const length = 4.4 / 14;
  for (let i = 0; i < 14; i++) {
    const top = (i + 1) * rise;
    const z0 = 9.4 + i * length;
    b.structure({ x0: 5.1, x1: 6.25, z0, z1: z0 + length, y0: Math.max(0, top - 0.36), y1: top }, marble);
    b.structure({ x0: 5.1, x1: 5.13, z0, z1: z0 + length, y0: top, y1: top + 0.13 }, 'skirting', false);
  }
  b.structure({ x0: 5.1, x1: 6.25, z0: 13.8, z1: 14.9, y0: 2.5, y1: 2.7 }, marble);
  b.structure({ x0: 6.25, x1: 6.55, z0: 13.8, z1: 14.9, y0: 2.6, y1: 2.88 }, marble);
  b.structure({ x0: 6.55, x1: 7.5, z0: 13.8, z1: 14.9, y0: 2.8, y1: 3.06 }, marble);
  // Black tiles along the window wall
  for (const [x0, x1, y] of [[5.1, 6.25, 2.7], [6.25, 6.55, 2.88], [6.55, 7.5, 3.06]] as const) b.structure({ x0, x1, z0: 14.87, z1: 14.9, y0: y, y1: y + 0.14 }, 'skirting', false);
  for (let i = 0; i < 2; i++) {
    const top = 3.06 + (i + 1) * rise;
    const z1 = 13.8 - i * tread;
    b.structure({ x0: 6.25, x1: 7.5, z0: z1 - tread, z1, y0: top - 0.36, y1: top }, marble);
    b.structure({ x0: 7.45, x1: 7.55, z0: z1 - tread, z1, y0: top - 0.4, y1: FLOOR_2 }, 'paint');
  }
  b.structure({ x0: 7.45, x1: 7.55, z0: 13.8, z1: 14.9, y0: 2.82, y1: 3.4 }, 'paint');
  // A low edge along the hole in the upper floor. The person cannot step over it.
  b.structure({ x0: 6.17, x1: 6.33, z0: 11, z1: 13.25, y0: FLOOR_2 - 0.2, y1: FLOOR_2 + 0.12 }, 'paint', false);
  b.structure({ x0: 6.17, x1: 6.27, z0: 13.25, z1: 13.8, y0: 2.4, y1: FLOOR_2 + 0.1 }, 'paint');
  // Rough stairs to the roof, above the first flight. They also turn at the window.
  const step = 4.6 / 15;
  const rough = 'concrete' as const;
  for (let i = 0; i < 15; i++) {
    const top = FLOOR_2 + (i + 1) * rise;
    const z0 = 9.2 + i * step;
    b.structure({ x0: 5.1, x1: 6.25, z0, z1: z0 + step, y0: Math.max(FLOOR_2, top - 0.4), y1: top }, rough);
  }
  b.block({ x0: 6.21, x1: 6.29, z0: 9.9, z1: 13.8, y0: FLOOR_2, y1: ROOF - 0.2 });
  b.structure({ x0: 5.1, x1: 6.25, z0: 13.8, z1: 14.9, y0: 6.28, y1: 6.48 }, rough);
  b.structure({ x0: 6.25, x1: 6.55, z0: 13.8, z1: 14.9, y0: 6.38, y1: 6.66 }, rough);
  b.structure({ x0: 6.55, x1: 7.55, z0: 13.8, z1: 14.9, y0: 6.6, y1: 6.84 }, rough);
  b.structure({ x0: 6.25, x1: 7.55, z0: 13.5, z1: 13.8, y0: 6.74, y1: 7.02 }, rough);
  // Low walls around the hole in the roof
  b.structure({ x0: 6.25, x1: 6.35, z0: 11.6, z1: 13.5, y0: ROOF, y1: ROOF + 0.9 }, paintOf);
  b.structure({ x0: 7.55, x1: 7.65, z0: 13.5, z1: 14.9, y0: ROOF, y1: ROOF + 0.9 }, paintOf);
}

function buildWindow(b: Builder, w: Window): void {
  const item = w.wall === 'x' ? b.item(w.middle, w.at + 0.001, 0, w.y ?? 0) : b.item(w.at + 0.001, w.middle, 90, w.y ?? 0);
  windowParts(item, w.width, w.bottom, w.top, w.glass ?? 'glassGreen');
  item.solid(w.width, w.top - w.bottom, 0.08, 0, 0, w.bottom);
}

function windowParts(item: Item, width: number, bottom: number, top: number, glass: Mat): void {
  const h = top - bottom;
  const f = 0.06;
  item
    .box(0, bottom, 0, width, f, 0.1, 'bronze')
    .box(0, top - f, 0, width, f, 0.1, 'bronze')
    .box(-width / 2 + f / 2, bottom, 0, f, h, 0.1, 'bronze')
    .box(width / 2 - f / 2, bottom, 0, f, h, 0.1, 'bronze')
    .box(0, bottom, 0, 0.05, h, 0.07, 'bronze');
  item.picture(0, bottom + h / 2, 0.01, width - 0.1, h - 0.1, glass);
  item.add(planeBack(width - 0.1, h - 0.1), 0, bottom + h / 2, -0.01, glass, 0, Math.PI, 0);
}

const planeBack = (w: number, h: number) => new PlaneGeometry(w, h);

const FRAME: Record<DoorStyle, Mat | null> = {
  'gate-small': null, 'gate-large': null, 'gate-plain': null, front: 'doorBlack', black: 'doorBlack', 'black-glass': 'doorBlack', washroom: 'bronze', glass: 'bronze', metal: 'darkSteel', wood: 'pine',
};

function buildDoorFrame(b: Builder, d: Door): void {
  const mat = FRAME[d.style];
  if (!mat) return;
  // Two thin halves, so that each room lights its own side.
  for (const side of [-1, 1]) {
    const depth = d.style === 'glass' ? 0.04 : 0.12;
    const off = side * depth / 2;
    const way = (doorTurn(d) * Math.PI) / 180;
    const item = b.item(d.x - Math.sin(way) * off, d.z + Math.cos(way) * off, doorTurn(d), d.y ?? 0);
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
    if (side === 1 && d.slant === undefined) item.solid(post, top, 0.24, -d.width / 2 - post / 2).solid(post, top, 0.24, d.width / 2 + post / 2);
  }
}

/** Real mirrors on the walls. `turn` is the direction they look to: 180 is north. */
export const mirrors = [
  { x: 1.35, y: 1.5, z: 2.1, turn: 180, width: 0.5, height: 0.62 },
  { x: -0.75, y: 1.5, z: 15.1, turn: 180, width: 0.62, height: 0.7 },
];
