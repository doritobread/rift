import Enemy from './Enemy.js';
import EventBus from '../core/EventBus.js';

export default class Boss extends Enemy {
  constructor(x, y, data) {
    super(x, y, data);
    this.isBoss = true;
    this.isLesserGuardian = data.isLesserGuardian || false;
    this.isFinalGuardian = data.isFinalGuardian || false;

    // Entrance state
    this._entering = true;
    this._enterTimer = 1.5; // seconds of entrance delay
    this._announced = false;

    // Phase system
    this.phase = 1;
    this._phase2Triggered = false;
  }

  update(dt, player, rooms) {
    if (this.dead) return;

    // Entrance delay
    if (this._entering) {
      this._enterTimer -= dt;
      if (!this._announced) {
        this._announced = true;
        EventBus.emit('boss:entering', { boss: this });
      }
      if (this._enterTimer <= 0) {
        this._entering = false;
        EventBus.emit('boss:active', { boss: this });
      }
      return;
    }

    // Phase 2 at 50% HP
    if (!this._phase2Triggered && this.hp < this.maxHp * 0.5) {
      this._phase2Triggered = true;
      this.phase = 2;
      this.speed *= 1.3;
      this.damage *= 1.2;
      this.attackCooldown *= 0.75;
      EventBus.emit('boss:phase2', { boss: this });
    }

    super.update(dt, player, rooms);
  }

  die() {
    if (this.dead) return;
    this.dead = true;
    EventBus.emit('boss:died', {
      boss: this,
      isLesserGuardian: this.isLesserGuardian,
      isFinalGuardian: this.isFinalGuardian,
      x: this.x,
      y: this.y,
    });
  }

  draw(ctx, camera) {
    if (this.dead) return;

    const screen = camera.worldToScreen(this.x, this.y);
    const r = this.radius;

    // Entrance pulse
    if (this._entering) {
      const pulse = Math.sin(Date.now() / 150) * 0.3 + 0.7;
      ctx.save();
      ctx.globalAlpha = pulse * 0.5;
      ctx.fillStyle = this.isLesserGuardian ? '#ff8800' : '#ff2200';
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, r * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Phase 2 glow
    if (this.phase === 2) {
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = '#ff4400';
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, r * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Shadow
    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(screen.x, screen.y + r, r, r * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Body
    const color = this.isLesserGuardian ? '#e87820' : '#cc2020';
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, r, 0, Math.PI * 2);
    ctx.fill();

    // Border
    ctx.strokeStyle = this.isLesserGuardian ? '#ffaa44' : '#ff6060';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
}
