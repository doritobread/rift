import Room from './Room.js';
import {
  TILE_TEMPLATES,
  SPINE_TEMPLATES,
  RIB_EAST_TEMPLATES,
  RIB_WEST_TEMPLATES,
} from './TileLibrary.js';
import { TILE_SIZE } from '../constants.js';

/**
 * Generates a spine-and-ribs dungeon layout from a seed string.
 *
 * Returns:
 *   rooms     - all Room instances
 *   spine     - subset of rooms forming the main path (ordered spawn → final boss)
 *   spawnRoom - the starting room
 *   lesserBossRoom
 *   finalBossRoom
 *   totalMobSlots - sum of mobSlots across all rooms (used for density estimation)
 */
export function generateMap(seed, spineLength = 7) {
  // Seeded RNG
  const rng = new window.seedrandom(seed);

  function rand() { return rng(); }
  function randInt(min, max) { return Math.floor(rand() * (max - min + 1)) + min; }
  function pick(arr) { return arr[Math.floor(rand() * arr.length)]; }
  function weightedPick(templates) {
    const totalWeight = templates.reduce((s, t) => s + t.weight, 0);
    let r = rand() * totalWeight;
    for (const t of templates) {
      r -= t.weight;
      if (r <= 0) return t;
    }
    return templates[templates.length - 1];
  }

  const rooms = [];
  const spine = [];

  // --- Build spine ---
  // Start with spawn room at origin
  const spawnTemplate = TILE_TEMPLATES.spawn;
  const spawnRoom = new Room(spawnTemplate, 0, 0);
  rooms.push(spawnRoom);
  spine.push(spawnRoom);

  let currentRoom = spawnRoom;
  let currentSouthExit = _getSouthExit(spawnRoom);

  const lesserBossIndex = Math.floor(spineLength / 2); // e.g. index 3 for length 7

  for (let i = 0; i < spineLength; i++) {
    let template;

    if (i === lesserBossIndex) {
      template = TILE_TEMPLATES.lesser_boss_room;
    } else if (i === spineLength - 1) {
      template = TILE_TEMPLATES.final_boss_room;
    } else {
      // Pick a spine template that has north+south connections
      const eligible = SPINE_TEMPLATES.concat([]); // may include t-junctions
      template = weightedPick(eligible);
    }

    // The new room's north connection aligns with the current room's south exit
    const northConn = template.connections.find(c => c.dir === 'north');
    let newX, newY;

    if (northConn) {
      // north connection point of new room must match currentSouthExit
      newX = currentSouthExit.x - northConn.tileX * TILE_SIZE;
      newY = currentSouthExit.y; // exit points into the top of the new room
    } else {
      // final_boss_room has no south but has north — place it below current exit
      const anyConn = template.connections[0];
      newX = currentSouthExit.x - anyConn.tileX * TILE_SIZE;
      newY = currentSouthExit.y;
    }

    const room = new Room(template, Math.round(newX), Math.round(newY));
    rooms.push(room);
    spine.push(room);

    // Add ribs off this room (not for boss rooms)
    if (template.type === 'normal') {
      const eastConn = template.connections.find(c => c.dir === 'east');
      const westConn = template.connections.find(c => c.dir === 'west');

      if (eastConn && rand() < 0.6) {
        const ribTemplate = pick(RIB_EAST_TEMPLATES);
        const exitX = room.worldX + eastConn.tileX * TILE_SIZE;
        const exitY = room.worldY + eastConn.tileY * TILE_SIZE;
        const ribWestConn = ribTemplate.connections.find(c => c.dir === 'west');
        const ribX = exitX;
        const ribY = exitY - ribWestConn.tileY * TILE_SIZE;
        const rib = new Room(ribTemplate, Math.round(ribX), Math.round(ribY));
        rooms.push(rib);
        _addMobSpawnPoints(rib, rng);
      }

      if (westConn && rand() < 0.6) {
        const ribTemplate = pick(RIB_WEST_TEMPLATES);
        const exitX = room.worldX + westConn.tileX * TILE_SIZE;
        const exitY = room.worldY + westConn.tileY * TILE_SIZE;
        const ribEastConn = ribTemplate.connections.find(c => c.dir === 'east');
        const ribX = exitX - ribEastConn.tileX * TILE_SIZE;
        const ribY = exitY - ribEastConn.tileY * TILE_SIZE;
        const rib = new Room(ribTemplate, Math.round(ribX), Math.round(ribY));
        rooms.push(rib);
        _addMobSpawnPoints(rib, rng);
      }
    }

    // Add mob spawn points to normal spine rooms
    if (template.type === 'normal') {
      _addMobSpawnPoints(room, rng);
    }

    currentRoom = room;
    const southConn = template.connections.find(c => c.dir === 'south');
    if (southConn) {
      currentSouthExit = {
        x: room.worldX + southConn.tileX * TILE_SIZE,
        y: room.worldY + southConn.tileY * TILE_SIZE,
      };
    }
  }

  const lesserBossRoom = spine[lesserBossIndex + 1]; // +1 because spine[0] is spawnRoom
  const finalBossRoom = spine[spine.length - 1];

  const totalMobSlots = rooms.reduce((s, r) => s + r.template.mobSlots, 0);

  // Compute world bounds (for camera clamping)
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const r of rooms) {
    minX = Math.min(minX, r.worldX);
    minY = Math.min(minY, r.worldY);
    maxX = Math.max(maxX, r.worldX + r.widthPx);
    maxY = Math.max(maxY, r.worldY + r.heightPx);
  }

  return {
    rooms,
    spine,
    spawnRoom,
    lesserBossRoom,
    finalBossRoom,
    totalMobSlots,
    bounds: { minX, minY, maxX, maxY },
  };
}

function _getSouthExit(room) {
  const southConn = room.template.connections.find(c => c.dir === 'south');
  if (!southConn) return { x: room.worldX + room.widthPx / 2, y: room.worldY + room.heightPx };
  return {
    x: room.worldX + southConn.tileX * TILE_SIZE,
    y: room.worldY + southConn.tileY * TILE_SIZE,
  };
}

function _addMobSpawnPoints(room, rng) {
  const floorCells = [];
  room.forEachFloor((wx, wy) => floorCells.push({ x: wx, y: wy }));

  const count = room.template.mobSlots;
  // Shuffle and pick N spawn points
  for (let i = floorCells.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [floorCells[i], floorCells[j]] = [floorCells[j], floorCells[i]];
  }

  room.mobSpawnPoints = floorCells.slice(0, count);
}
