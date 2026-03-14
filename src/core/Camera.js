import { CANVAS_WIDTH, CANVAS_HEIGHT, CAMERA_LERP } from '../constants.js';

export default class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this._targetX = 0;
    this._targetY = 0;
    this._minX = null;
    this._minY = null;
    this._maxX = null;
    this._maxY = null;
  }

  follow(worldX, worldY) {
    this._targetX = worldX;
    this._targetY = worldY;
  }

  setBounds(minX, minY, maxX, maxY) {
    this._minX = minX + CANVAS_WIDTH / 2;
    this._minY = minY + CANVAS_HEIGHT / 2;
    this._maxX = maxX - CANVAS_WIDTH / 2;
    this._maxY = maxY - CANVAS_HEIGHT / 2;
  }

  clearBounds() {
    this._minX = null;
  }

  update(dt) {
    this.x += (this._targetX - this.x) * CAMERA_LERP;
    this.y += (this._targetY - this.y) * CAMERA_LERP;

    if (this._minX !== null) {
      this.x = Math.max(this._minX, Math.min(this._maxX, this.x));
      this.y = Math.max(this._minY, Math.min(this._maxY, this.y));
    }
  }

  // Convert world coords to screen coords
  worldToScreen(worldX, worldY) {
    return {
      x: worldX - this.x + CANVAS_WIDTH / 2,
      y: worldY - this.y + CANVAS_HEIGHT / 2,
    };
  }

  // Convert screen coords to world coords
  screenToWorld(screenX, screenY) {
    return {
      x: screenX + this.x - CANVAS_WIDTH / 2,
      y: screenY + this.y - CANVAS_HEIGHT / 2,
    };
  }

  // Apply camera transform to canvas context
  apply(ctx) {
    ctx.translate(
      Math.round(CANVAS_WIDTH / 2 - this.x),
      Math.round(CANVAS_HEIGHT / 2 - this.y)
    );
  }

  // Snap camera to target (no lerp) — use when teleporting or first frame
  snap(worldX, worldY) {
    this.x = worldX;
    this.y = worldY;
    this._targetX = worldX;
    this._targetY = worldY;
  }
}
