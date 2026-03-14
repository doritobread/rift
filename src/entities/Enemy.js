import Entity from './Entity.js';
import EventBus from '../core/EventBus.js';

const STATE = {
  IDLE: 'IDLE',
  AGGRO: 'AGGRO',
  ATTACK: 'ATTACK',
  DEAD: 'DEAD',
};

export default class Enemy extends Entity {
  constructor(x, y, data) {
    super(x, y, data.hp);
    this.data = data;
    this.radius = data.radius || 14;
    this.speed = data.speed || 90;
    this.damage = data.damage || 10;
    this.attackCooldown = data.attackCooldown || 1.2;
    this.aggroRange = data.aggroRange || 250;
    this.attackRange = data.attackRange || 40;
    this.isElite = data.isElite || false;
    this.xpValue = data.xpValue || 1;

    this._state = STATE.IDLE;
    this._attackTimer = 0;
    this._wanderTimer = 0;
    this._wanderDx = 0;
    this._wanderDy = 0;

    // Spawn position for idle wandering
    this._spawnX = x;
    this._spawnY = y;
  }

  update(dt, player, rooms) {
    super.update(dt);
    if (this.dead) return;

    this._attackTimer = Math.max(0, this._attackTimer - dt);

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    switch (this._state) {
      case STATE.IDLE:
        this._doIdle(dt, dist);
        if (dist < this.aggroRange) this._state = STATE.AGGRO;
        break;

      case STATE.AGGRO:
        this._doChase(dt, dx, dy, dist, player, rooms);
        if (dist < this.attackRange) this._state = STATE.ATTACK;
        break;

      case STATE.ATTACK:
        if (dist > this.attackRange * 1.5) {
          this._state = STATE.AGGRO;
        } else {
          this._doAttack(dt, player);
        }
        break;
    }

    // Re-aggro if player comes close while idle
    if (this._state === STATE.IDLE && dist < this.aggroRange) {
      this._state = STATE.AGGRO;
    }
  }

  _doIdle(dt, distToPlayer) {
    this._wanderTimer -= dt;
    if (this._wanderTimer <= 0) {
      // Pick new wander direction
      const angle = Math.random() * Math.PI * 2;
      this._wanderDx = Math.cos(angle);
      this._wanderDy = Math.sin(angle);
      this._wanderTimer = 1 + Math.random() * 2;
    }

    const wanDist = Math.sqrt(
      (this.x - this._spawnX) ** 2 + (this.y - this._spawnY) ** 2
    );

    // Don't wander too far from spawn
    if (wanDist > 80) {
      const dx = this._spawnX - this.x;
      const dy = this._spawnY - this.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      this.vx = (dx / len) * 40;
      this.vy = (dy / len) * 40;
    } else {
      this.vx = this._wanderDx * 40;
      this.vy = this._wanderDy * 40;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  _doChase(dt, dx, dy, dist, player, rooms) {
    if (dist < 2) return;

    let speed = this.speed;
    // Slow effect
    if (this.hasStatus('slow')) {
      const slow = this.getStatus('slow');
      speed *= (1 - (slow.value || 0.4));
    }

    const nx = dx / dist;
    const ny = dy / dist;
    const newX = this.x + nx * speed * dt;
    const newY = this.y + ny * speed * dt;

    // Basic collision — check enemy doesn't overlap player too much
    const newDist = Math.sqrt((newX - player.x) ** 2 + (newY - player.y) ** 2);
    if (newDist > this.radius + player.radius) {
      this.x = newX;
      this.y = newY;
    }
  }

  _doAttack(dt, player) {
    if (this._attackTimer <= 0) {
      player.takeDamage(this.damage);

      // Frost Armor passive — slow attacker
      if (player.passive?.id === 'frost_armor') {
        this.applyStatus('slow', 2, 0.35);
      }

      this._attackTimer = this.attackCooldown;
    }
  }

  die() {
    if (this.dead) return;
    super.die();
    EventBus.emit('enemy:died', { enemy: this, x: this.x, y: this.y });
  }

  draw(ctx, camera) {
    if (this.dead) return;
    const screen = camera.worldToScreen(this.x, this.y);
    const r = this.radius;

    // Shadow
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(screen.x, screen.y + r - 2, r * 0.8, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Body
    const color = this.isElite ? '#cc44ff' : (this.data.color || '#cc4444');
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, r, 0, Math.PI * 2);
    ctx.fill();

    // Elite ring
    if (this.isElite) {
      ctx.strokeStyle = '#ff88ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, r + 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Slow indicator
    if (this.hasStatus('slow')) {
      ctx.fillStyle = 'rgba(80,160,255,0.35)';
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // HP bar
    if (this.hp < this.maxHp) {
      const bw = r * 2.5, bh = 4;
      const bx = screen.x - bw / 2;
      const by = screen.y - r - 8;
      ctx.fillStyle = '#333';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#ff4444';
      ctx.fillRect(bx, by, bw * (this.hp / this.maxHp), bh);
    }
  }
}
