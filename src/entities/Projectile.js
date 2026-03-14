import EventBus from '../core/EventBus.js';

let _pid = 1;

export default class Projectile {
  constructor({ x, y, dirX, dirY, speed, range, damage, radius, element, caster, skillId, onHit }) {
    this.id = _pid++;
    this.x = x;
    this.y = y;
    this.vx = dirX * speed;
    this.vy = dirY * speed;
    this.damage = damage;
    this.radius = radius || 6;
    this.element = element || 'physical';
    this.caster = caster;
    this.skillId = skillId;
    this.onHit = onHit; // optional callback(enemy, proj)
    this.dead = false;

    this._startX = x;
    this._startY = y;
    this._maxRange = range || 800;
    this._traveled = 0;

    // Chain lightning state
    this._bounceCount = 0;
    this._maxBounces = 0;
    this._bouncedTargets = new Set();

    // Bleed DoT state
    this._bleedDot = null;
  }

  update(dt, enemies) {
    if (this.dead) return;

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this._traveled += Math.sqrt(this.vx * this.vx + this.vy * this.vy) * dt;

    if (this._traveled >= this._maxRange) {
      this.dead = true;
      return;
    }

    // Check collisions with enemies
    for (const enemy of enemies) {
      if (enemy.dead) continue;
      if (this._bouncedTargets.has(enemy.id)) continue;

      const dx = enemy.x - this.x;
      const dy = enemy.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < this.radius + enemy.radius) {
        this._hitEnemy(enemy, enemies);
        break;
      }
    }
  }

  _hitEnemy(enemy, enemies) {
    enemy.applyDamage(this.damage);
    if (this.onHit) this.onHit(enemy, this);
    EventBus.emit('projectile:hit', { enemy, projectile: this, x: enemy.x, y: enemy.y });

    if (this._maxBounces > 0 && this._bounceCount < this._maxBounces) {
      this._bouncedTargets.add(enemy.id);
      this._bounceCount++;
      // Find nearest eligible target
      let nearest = null, nearestDist = Infinity;
      for (const e of enemies) {
        if (e.dead || this._bouncedTargets.has(e.id)) continue;
        const d = Math.sqrt((e.x - enemy.x) ** 2 + (e.y - enemy.y) ** 2);
        if (d < nearestDist && d < 300) {
          nearestDist = d;
          nearest = e;
        }
      }
      if (nearest) {
        const dx = nearest.x - this.x;
        const dy = nearest.y - this.y;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        this.vx = (dx / len) * speed;
        this.vy = (dy / len) * speed;
        this.x = enemy.x;
        this.y = enemy.y;
        // Reset range for bounce
        this._startX = this.x;
        this._startY = this.y;
        this._traveled = 0;
        this._maxRange = 350;
      } else {
        this.dead = true;
      }
    } else {
      this.dead = true;
    }
  }

  draw(ctx, camera) {
    if (this.dead) return;
    const screen = camera.worldToScreen(this.x, this.y);

    const colorMap = {
      fire:      '#ff6622',
      cold:      '#44aaff',
      lightning: '#ffff44',
      arcane:    '#cc44ff',
      physical:  '#dddddd',
    };

    const color = colorMap[this.element] || '#ffffff';

    // Glow
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, this.radius * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Core
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // Colored center
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, this.radius * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}
