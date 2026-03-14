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
    // Only clamp an axis when the map is larger than the viewport in that dimension.
    // If the map is smaller, the camera follows freely (no clamping) — prevents
    // the inverted-bounds lock where _minX > _maxX causes the camera to snap to a corner.
    const halfW = CANVAS_WIDTH / 2;
    const halfH = CANVAS_HEIGHT / 2;

    const cMinX = minX + halfW;
    const cMaxX = maxX - halfW;
    this._minX = cMinX < cMaxX ? cMinX : null;
    this._maxX = cMinX < cMaxX ? cMaxX : null;

    const cMinY = minY + halfH;
    const cMaxY = maxY - halfH;
    this._minY = cMinY < cMaxY ? cMinY : null;
    this._maxY = cMinY < cMaxY ? cMaxY : null;
  }

  clearBounds() {
    this._minX = null;
    this._minY = null;
  }

  update(dt) {
    this.x += (this._targetX - this.x) * CAMERA_LERP;
    this.y += (this._targetY - this.y) * CAMERA_LERP;

    if (this._minX !== null) this.x = Math.max(this._minX, Math.min(this._maxX, this.x));
    if (this._minY !== null) this.y = Math.max(this._minY, Math.min(this._maxY, this.y));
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
