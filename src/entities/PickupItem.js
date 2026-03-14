import EventBus from '../core/EventBus.js';
import { RARITY_COLOR } from '../constants.js';

let _iid = 1;

export default class PickupItem {
  constructor(x, y, item) {
    this.id = _iid++;
    this.x = x;
    this.y = y;
    this.item = item; // GearGenerator output
    this.dead = false;
    this.radius = 12;

    // Gentle bob animation
    this._bobOffset = Math.random() * Math.PI * 2;
    this._bobTimer = 0;

    // Magnet range
    this.magnetRange = 60;
    this.pickupRange = 25;
  }

  update(dt, player) {
    this._bobTimer += dt;

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Magnet toward player when close
    if (dist < this.magnetRange) {
      const speed = 200;
      this.x += (dx / dist) * speed * dt;
      this.y += (dy / dist) * speed * dt;
    }

    // Pick up
    if (dist < this.pickupRange) {
      this.dead = true;
      EventBus.emit('item:picked', { item: this.item });
    }
  }

  draw(ctx, camera) {
    if (this.dead) return;
    const screen = camera.worldToScreen(this.x, this.y);
    const bob = Math.sin(this._bobTimer * 3 + this._bobOffset) * 3;

    const color = RARITY_COLOR[this.item.rarity] || '#ffffff';

    // Glow
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y + bob, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Item gem
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y + bob, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y + bob, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
}
