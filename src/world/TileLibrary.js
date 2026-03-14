import { TILE_SIZE } from '../constants.js';

/**
 * Tile templates: 2D grids of 0 (floor) and 1 (wall).
 * Connections are at fixed positions relative to origin.
 * Origin is top-left corner of the room in world space.
 *
 * Each template:
 *   id         - unique string
 *   cols       - width in tiles
 *   rows       - height in tiles
 *   connections - array of { dir:'north'|'south'|'east'|'west', offsetX, offsetY }
 *                 offsetX/Y are in tile units from the room origin, pointing to the
 *                 center column/row of the corridor opening
 *   grid       - rows x cols array, 1=wall, 0=floor
 *   mobSlots   - minimum mob spawn count
 *   weight     - probability weight in generator
 *   type       - 'normal' | 'spawn' | 'lesser_boss' | 'final_boss' | 'rib'
 */

function makeGrid(rows, cols, wallFn) {
  const g = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      row.push(wallFn(r, c, rows, cols) ? 1 : 0);
    }
    g.push(row);
  }
  return g;
}

// Standard wall: perimeter is wall
function perimeterWall(r, c, rows, cols) {
  return r === 0 || r === rows - 1 || c === 0 || c === cols - 1;
}

// Open corridor in north wall (col 3-4 of 8-wide room)
function openNorth(r, c, rows, cols) {
  if (r === 0 && (c === 3 || c === 4)) return false;
  return perimeterWall(r, c, rows, cols);
}
function openSouth(r, c, rows, cols) {
  if (r === rows - 1 && (c === 3 || c === 4)) return false;
  return perimeterWall(r, c, rows, cols);
}
function openEast(r, c, rows, cols) {
  if (c === cols - 1 && (r === 3 || r === 4)) return false;
  return perimeterWall(r, c, rows, cols);
}
function openWest(r, c, rows, cols) {
  if (c === 0 && (r === 3 || r === 4)) return false;
  return perimeterWall(r, c, rows, cols);
}

// Connection point helpers — pixel offset FROM room origin to the exit tile center
// For a room origin at (rx, ry) world pixels, the north exit center is at:
//   (rx + 3.5 * TILE_SIZE, ry)
const CORRIDOR_CENTER = 3.5; // tile index 3 and 4 = corridor, center is 3.5

export const TILE_TEMPLATES = {
  spawn: {
    id: 'spawn',
    cols: 8,
    rows: 8,
    connections: [
      { dir: 'south', tileX: CORRIDOR_CENTER, tileY: 8 }
    ],
    grid: makeGrid(8, 8, openSouth),
    mobSlots: 0,
    weight: 0,
    type: 'spawn',
  },

  corridor_ns: {
    id: 'corridor_ns',
    cols: 8,
    rows: 10,
    connections: [
      { dir: 'north', tileX: CORRIDOR_CENTER, tileY: 0 },
      { dir: 'south', tileX: CORRIDOR_CENTER, tileY: 10 },
    ],
    grid: makeGrid(10, 8, (r, c, rows, cols) => {
      if (r === 0 && (c === 3 || c === 4)) return false;
      if (r === rows - 1 && (c === 3 || c === 4)) return false;
      return perimeterWall(r, c, rows, cols);
    }),
    mobSlots: 5,
    weight: 4,
    type: 'normal',
  },

  corridor_ns_wide: {
    id: 'corridor_ns_wide',
    cols: 10,
    rows: 10,
    connections: [
      { dir: 'north', tileX: 4.5, tileY: 0 },
      { dir: 'south', tileX: 4.5, tileY: 10 },
    ],
    grid: makeGrid(10, 10, (r, c, rows, cols) => {
      if (r === 0 && (c >= 4 && c <= 5)) return false;
      if (r === rows - 1 && (c >= 4 && c <= 5)) return false;
      return perimeterWall(r, c, rows, cols);
    }),
    mobSlots: 8,
    weight: 3,
    type: 'normal',
  },

  t_junction: {
    id: 't_junction',
    cols: 8,
    rows: 10,
    connections: [
      { dir: 'north', tileX: CORRIDOR_CENTER, tileY: 0 },
      { dir: 'south', tileX: CORRIDOR_CENTER, tileY: 10 },
      { dir: 'east',  tileX: 8,              tileY: 4.5 },
    ],
    grid: makeGrid(10, 8, (r, c, rows, cols) => {
      if (r === 0 && (c === 3 || c === 4)) return false;
      if (r === rows - 1 && (c === 3 || c === 4)) return false;
      if (c === cols - 1 && (r === 3 || r === 4 || r === 5 || r === 6)) return false;
      return perimeterWall(r, c, rows, cols);
    }),
    mobSlots: 6,
    weight: 2,
    type: 'normal',
  },

  t_junction_west: {
    id: 't_junction_west',
    cols: 8,
    rows: 10,
    connections: [
      { dir: 'north', tileX: CORRIDOR_CENTER, tileY: 0 },
      { dir: 'south', tileX: CORRIDOR_CENTER, tileY: 10 },
      { dir: 'west',  tileX: 0,              tileY: 4.5 },
    ],
    grid: makeGrid(10, 8, (r, c, rows, cols) => {
      if (r === 0 && (c === 3 || c === 4)) return false;
      if (r === rows - 1 && (c === 3 || c === 4)) return false;
      if (c === 0 && (r === 3 || r === 4 || r === 5 || r === 6)) return false;
      return perimeterWall(r, c, rows, cols);
    }),
    mobSlots: 6,
    weight: 2,
    type: 'normal',
  },

  rib_east: {
    id: 'rib_east',
    cols: 8,
    rows: 8,
    connections: [
      { dir: 'west', tileX: 0, tileY: 3.5 },
    ],
    grid: makeGrid(8, 8, (r, c, rows, cols) => {
      if (c === 0 && (r === 3 || r === 4)) return false;
      return perimeterWall(r, c, rows, cols);
    }),
    mobSlots: 6,
    weight: 3,
    type: 'rib',
  },

  rib_west: {
    id: 'rib_west',
    cols: 8,
    rows: 8,
    connections: [
      { dir: 'east', tileX: 8, tileY: 3.5 },
    ],
    grid: makeGrid(8, 8, (r, c, rows, cols) => {
      if (c === cols - 1 && (r === 3 || r === 4)) return false;
      return perimeterWall(r, c, rows, cols);
    }),
    mobSlots: 6,
    weight: 3,
    type: 'rib',
  },

  lesser_boss_room: {
    id: 'lesser_boss_room',
    cols: 14,
    rows: 12,
    connections: [
      { dir: 'north', tileX: 6.5, tileY: 0 },
      { dir: 'south', tileX: 6.5, tileY: 12 },
    ],
    grid: makeGrid(12, 14, (r, c, rows, cols) => {
      if (r === 0 && (c === 6 || c === 7)) return false;
      if (r === rows - 1 && (c === 6 || c === 7)) return false;
      return perimeterWall(r, c, rows, cols);
    }),
    mobSlots: 0,
    weight: 0,
    type: 'lesser_boss',
  },

  final_boss_room: {
    id: 'final_boss_room',
    cols: 16,
    rows: 14,
    connections: [
      { dir: 'north', tileX: 7.5, tileY: 0 },
    ],
    grid: makeGrid(14, 16, (r, c, rows, cols) => {
      if (r === 0 && (c === 7 || c === 8)) return false;
      return perimeterWall(r, c, rows, cols);
    }),
    mobSlots: 0,
    weight: 0,
    type: 'final_boss',
  },
};

// Spine-eligible templates (have north + south connections)
export const SPINE_TEMPLATES = Object.values(TILE_TEMPLATES).filter(t =>
  t.type === 'normal' &&
  t.connections.some(c => c.dir === 'north') &&
  t.connections.some(c => c.dir === 'south')
);

// Rib templates (connect to spine via east/west)
export const RIB_EAST_TEMPLATES = Object.values(TILE_TEMPLATES).filter(t =>
  t.type === 'rib' && t.connections.some(c => c.dir === 'west')
);

export const RIB_WEST_TEMPLATES = Object.values(TILE_TEMPLATES).filter(t =>
  t.type === 'rib' && t.connections.some(c => c.dir === 'east')
);
