import { TILE_SIZE } from '../constants.js';

export default class Room {
  constructor(template, worldX, worldY) {
    this.template = template;
    this.worldX = worldX; // top-left corner in world pixels
    this.worldY = worldY;
    this.id = template.id + '_' + Math.random().toString(36).slice(2, 8);
    this.type = template.type;

    this.enemies = [];       // Enemy instances spawned in this room
    this.isRevealed = false; // True once player enters

    // Mob spawn points (populated by MapGenerator)
    this.mobSpawnPoints = [];
  }

  get widthPx() { return this.template.cols * TILE_SIZE; }
  get heightPx() { return this.template.rows * TILE_SIZE; }

  // Returns true if world point (x, y) is inside this room's bounding rect
  contains(x, y) {
    return x >= this.worldX && x < this.worldX + this.widthPx &&
           y >= this.worldY && y < this.worldY + this.heightPx;
  }

  // Returns true if world point (x, y) is on a walkable (floor) tile
  isWalkable(x, y) {
    const tileCol = Math.floor((x - this.worldX) / TILE_SIZE);
    const tileRow = Math.floor((y - this.worldY) / TILE_SIZE);
    const grid = this.template.grid;
    if (tileRow < 0 || tileRow >= grid.length) return false;
    if (tileCol < 0 || tileCol >= grid[0].length) return false;
    return grid[tileRow][tileCol] === 0;
  }

  // Iterate all wall cells; call fn(worldX, worldY, col, row) for each
  forEachWall(fn) {
    const grid = this.template.grid;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === 1) {
          fn(
            this.worldX + c * TILE_SIZE,
            this.worldY + r * TILE_SIZE,
            c, r
          );
        }
      }
    }
  }

  // Iterate all floor cells
  forEachFloor(fn) {
    const grid = this.template.grid;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === 0) {
          fn(
            this.worldX + c * TILE_SIZE + TILE_SIZE / 2,
            this.worldY + r * TILE_SIZE + TILE_SIZE / 2,
            c, r
          );
        }
      }
    }
  }

  draw(ctx) {
    const grid = this.template.grid;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const wx = this.worldX + c * TILE_SIZE;
        const wy = this.worldY + r * TILE_SIZE;
        if (grid[r][c] === 1) {
          // Wall
          ctx.fillStyle = '#1a1a2e';
          ctx.fillRect(wx, wy, TILE_SIZE, TILE_SIZE);
          // Wall top highlight
          ctx.fillStyle = '#252545';
          ctx.fillRect(wx, wy, TILE_SIZE, 3);
        } else {
          // Floor
          ctx.fillStyle = this._floorColor();
          ctx.fillRect(wx, wy, TILE_SIZE, TILE_SIZE);
          // Floor grid lines
          ctx.strokeStyle = 'rgba(255,255,255,0.03)';
          ctx.lineWidth = 1;
          ctx.strokeRect(wx, wy, TILE_SIZE, TILE_SIZE);
        }
      }
    }
  }

  _floorColor() {
    switch (this.type) {
      case 'spawn':        return '#1c1c2c';
      case 'lesser_boss':  return '#1e1a28';
      case 'final_boss':   return '#1e1618';
      case 'rib':          return '#191924';
      default:             return '#1a1a28';
    }
  }
}
