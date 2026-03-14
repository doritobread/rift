import Entity from './Entity.js';
import InputManager from '../core/InputManager.js';
import EventBus from '../core/EventBus.js';
import {
  PLAYER_SPEED, PLAYER_RADIUS, PLAYER_DASH_DISTANCE, PLAYER_DASH_COOLDOWN, KEY
} from '../constants.js';

export default class Player extends Entity {
  constructor(x, y, classDef, selectedSkills, passive) {
    super(x, y, 100);
    this.radius = PLAYER_RADIUS;
    this.classDef = classDef;
    this.skills = selectedSkills; // array of skill data objects (4)
    this.passive = passive;

    // Resource system
    this.resource = classDef.createResource();

    // Cooldowns per skill slot [0..3]
    this.cooldowns = [0, 0, 0, 0];

    // Dash
    this.dashCooldown = 0;
    this.dashDuration = 0;
    this.dashVx = 0;
    this.dashVy = 0;
    this.DASH_DURATION = 0.12; // seconds

    // Passive counters
    this.castCount = 0;       // for Arcane Surge
    this.killCount = 0;       // for Blood Rage
    this.consecutiveHits = 0; // for Battle Momentum

    // Score tracking
    this.damageDealt = 0;
    this.kills = 0;

    // Invincibility frames after taking damage
    this.iframes = 0;

    // Absorb shield (Battle Shout)
    this.shield = 0;

    // Buffs: { damageBonus, speedBonus, attackSpeedBonus, duration }
    this.buffs = [];
  }

  get totalDamageBonus() {
    return this.buffs.reduce((s, b) => s + (b.damageBonus || 0), 0);
  }
  get totalSpeedBonus() {
    return this.buffs.reduce((s, b) => s + (b.speedBonus || 0), 0);
  }
  get totalAttackSpeedBonus() {
    return this.buffs.reduce((s, b) => s + (b.attackSpeedBonus || 0), 0);
  }

  takeDamage(amount) {
    if (this.iframes > 0 || this.dead) return;
    // Absorb shield first
    if (this.shield > 0) {
      const absorbed = Math.min(this.shield, amount);
      this.shield -= absorbed;
      amount -= absorbed;
    }
    if (amount > 0) {
      this.applyDamage(amount);
      this.iframes = 0.4; // 400ms of iframes

      // Iron Skin passive
      if (this.passive?.id === 'iron_skin') {
        const existing = this.getStatus('iron_skin');
        const stacks = existing ? Math.min(5, existing.value + 1) : 1;
        this.applyStatus('iron_skin', 8, stacks);
      }

      // Frost Armor passive
      // (enemies check for this on their update; we just need to track it)
    }
  }

  update(dt, rooms, entities) {
    super.update(dt);

    this.iframes = Math.max(0, this.iframes - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);

    // Tick buffs
    this.buffs = this.buffs.filter(b => {
      b.duration -= dt;
      return b.duration > 0;
    });

    // Blood Rage move speed stacks decay naturally via status system
    this._tickStatuses(dt);

    // Tick cooldowns
    for (let i = 0; i < 4; i++) {
      this.cooldowns[i] = Math.max(0, this.cooldowns[i] - dt);
    }

    // Resource regen
    this.resource.regen(dt);

    // Movement
    let mx = 0, my = 0;
    if (InputManager.isDown(KEY.W)) my -= 1;
    if (InputManager.isDown(KEY.S)) my += 1;
    if (InputManager.isDown(KEY.A)) mx -= 1;
    if (InputManager.isDown(KEY.D)) mx += 1;

    if (mx !== 0 || my !== 0) {
      const len = Math.sqrt(mx * mx + my * my);
      mx /= len; my /= len;
    }

    const speedMult = 1 + this.totalSpeedBonus;
    let speed = PLAYER_SPEED * speedMult;

    if (this.dashDuration > 0) {
      this.dashDuration -= dt;
      this.vx = this.dashVx;
      this.vy = this.dashVy;
    } else {
      this.dashDuration = 0;
      this.vx = mx * speed;
      this.vy = my * speed;
    }

    // Apply velocity with collision
    this._moveWithCollision(dt, rooms);

    // Dash input (spacebar)
    if (InputManager.isJustPressed(KEY.SPACE) && this.dashCooldown <= 0) {
      this._doDash();
    }
  }

  _doDash() {
    const mouse = InputManager.mouse;
    let dx = mouse.x - this.x;
    let dy = mouse.y - this.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    dx /= len; dy /= len;

    if (this.classDef.dashBehavior === 'TELEPORT') {
      if (this.resource.spend(this.classDef.dashManaCost || 20)) {
        this.x += dx * PLAYER_DASH_DISTANCE;
        this.y += dy * PLAYER_DASH_DISTANCE;
        this.dashCooldown = PLAYER_DASH_COOLDOWN;
        EventBus.emit('player:dashed', { x: this.x, y: this.y });
      }
    } else {
      // Free dash
      const dashSpeed = PLAYER_DASH_DISTANCE / this.DASH_DURATION;
      this.dashVx = dx * dashSpeed;
      this.dashVy = dy * dashSpeed;
      this.dashDuration = this.DASH_DURATION;
      this.dashCooldown = PLAYER_DASH_COOLDOWN;
      EventBus.emit('player:dashed', { x: this.x, y: this.y });
    }
  }

  _moveWithCollision(dt, rooms) {
    // Try x movement
    const newX = this.x + this.vx * dt;
    if (this._isWalkable(newX, this.y, rooms)) {
      this.x = newX;
    } else {
      this.vx = 0;
    }

    // Try y movement
    const newY = this.y + this.vy * dt;
    if (this._isWalkable(this.x, newY, rooms)) {
      this.y = newY;
    } else {
      this.vy = 0;
    }
  }

  _isWalkable(x, y, rooms) {
    // Check a small cross of points around the player radius
    const offsets = [
      [0, 0],
      [this.radius - 2, 0], [-this.radius + 2, 0],
      [0, this.radius - 2], [0, -this.radius + 2],
    ];
    for (const [ox, oy] of offsets) {
      const px = x + ox, py = y + oy;
      let inAnyRoom = false;
      for (const room of rooms) {
        if (room.contains(px, py) && room.isWalkable(px, py)) {
          inAnyRoom = true;
          break;
        }
      }
      if (!inAnyRoom) return false;
    }
    return true;
  }

  onKill() {
    this.kills++;
    this.killCount++;

    // Blood Rage
    if (this.passive?.id === 'blood_rage') {
      const existing = this.getStatus('blood_rage');
      const stacks = existing ? existing.value + 1 : 1;
      this.applyStatus('blood_rage', 3, stacks);
    }

    // Mana Void
    if (this.passive?.id === 'mana_void') {
      this.resource.restore(5);
    }
  }

  addBuff(buff) {
    this.buffs.push({ ...buff });
  }

  addShield(amount) {
    this.shield = Math.min(this.maxHp * 0.5, this.shield + amount);
  }

  draw(ctx, camera) {
    const screen = camera.worldToScreen(this.x, this.y);
    const r = this.radius;

    // Shadow
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(screen.x, screen.y + r - 2, r * 0.8, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Dash trail effect
    if (this.dashDuration > 0) {
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = this.classDef.color || '#88aaff';
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, r * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Shield glow
    if (this.shield > 0) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = '#ffffffaa';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, r + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Body
    const color = this.classDef.color || '#4488ff';
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, r, 0, Math.PI * 2);
    ctx.fill();

    // Mouse direction indicator
    const mouse = InputManager.mouse;
    const aimDx = mouse.x - this.x;
    const aimDy = mouse.y - this.y;
    const aimLen = Math.sqrt(aimDx * aimDx + aimDy * aimDy) || 1;
    const tipX = screen.x + (aimDx / aimLen) * (r + 6);
    const tipY = screen.y + (aimDy / aimLen) * (r + 6);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(tipX, tipY, 4, 0, Math.PI * 2);
    ctx.fill();

    // HP bar above player
    if (this.hp < this.maxHp) {
      const bw = 40, bh = 4;
      const bx = screen.x - bw / 2;
      const by = screen.y - r - 10;
      ctx.fillStyle = '#333';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#44ff44';
      ctx.fillRect(bx, by, bw * (this.hp / this.maxHp), bh);
    }
  }
}
