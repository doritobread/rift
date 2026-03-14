let _nextId = 1;

export default class Entity {
  constructor(x, y, hp) {
    this.id = _nextId++;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.hp = hp;
    this.maxHp = hp;
    this.dead = false;
    this.radius = 12; // collision radius

    // Status effects: [{ type, duration, remaining, value }]
    this.statusEffects = [];
  }

  applyDamage(amount) {
    if (this.dead) return;
    this.hp = Math.max(0, this.hp - amount);
    if (this.hp <= 0) this.die();
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  applyStatus(type, duration, value = 1) {
    // Refresh if already present
    const existing = this.statusEffects.find(s => s.type === type);
    if (existing) {
      existing.remaining = duration;
      existing.value = value;
    } else {
      this.statusEffects.push({ type, duration, remaining: duration, value });
    }
  }

  hasStatus(type) {
    return this.statusEffects.some(s => s.type === type && s.remaining > 0);
  }

  getStatus(type) {
    return this.statusEffects.find(s => s.type === type);
  }

  _tickStatuses(dt) {
    for (const s of this.statusEffects) {
      s.remaining -= dt;
    }
    this.statusEffects = this.statusEffects.filter(s => s.remaining > 0);
  }

  die() {
    this.dead = true;
  }

  update(dt) {
    this._tickStatuses(dt);
  }

  draw(ctx, camera) {
    // Base implementation: draw a circle
    const screen = camera.worldToScreen(this.x, this.y);
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
}
