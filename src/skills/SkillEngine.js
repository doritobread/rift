/**
 * SkillEngine — executes skill data entries.
 * All 6 delivery shapes implemented here.
 * No new code needed to add skills or classes.
 */
import Projectile from '../entities/Projectile.js';
import EventBus from '../core/EventBus.js';

export default class SkillEngine {
  constructor(player, projectiles, enemies) {
    this.player = player;
    this.projectiles = projectiles;
    this.enemies = enemies;

    // Channel state
    this._channeling = null; // { skill, mouseX, mouseY }
    this._channelX = 0;
    this._channelY = 0;

    // Delayed effects (meteor)
    this.delayedEffects = [];

    // Visual effects list (for rendering)
    this.effects = [];
  }

  cast(skill, slotIndex, mouseX, mouseY) {
    const p = this.player;

    // Mana check
    if (!p.resource.canAfford(skill.manaCost || 0)) return false;
    if (p.cooldowns[slotIndex] > 0) return false;

    switch (skill.shape) {
      case 'PROJECTILE': return this._castProjectile(skill, slotIndex, mouseX, mouseY);
      case 'CONE':       return this._castCone(skill, slotIndex, mouseX, mouseY);
      case 'AOE_CIRCLE': return this._castAoe(skill, slotIndex, mouseX, mouseY);
      case 'NOVA':       return this._castNova(skill, slotIndex);
      case 'BUFF_SELF':  return this._castBuff(skill, slotIndex);
      case 'CHANNEL':    return this._startChannel(skill, slotIndex, mouseX, mouseY);
    }
    return false;
  }

  updateChannel(isHeld, mouseX, mouseY, dt) {
    if (!this._channeling) return;
    if (!isHeld) {
      this._channeling = null;
      return;
    }

    const skill = this._channeling;
    const p = this.player;

    // Drain mana
    const cost = (skill.manaCostPerSecond || 0) * dt;
    if (!p.resource.canAfford(cost)) {
      this._channeling = null;
      return;
    }
    p.resource.spend(cost);

    // Deal damage
    const dps = (skill.damagePerSecond || 0) * dt;
    const dmg = dps * (1 + p.totalDamageBonus);
    const cx = skill.centeredOnPlayer ? p.x : Math.min(p.x + (mouseX - p.x) * 0.8, p.x + (skill.range || 400));
    const cy = skill.centeredOnPlayer ? p.y : Math.min(p.y + (mouseY - p.y) * 0.8, p.y + (skill.range || 400));

    // Clamp channel target to range
    const dx = mouseX - p.x, dy = mouseY - p.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    const range = skill.range || 400;
    const tx = skill.centeredOnPlayer ? p.x : p.x + (dx / dist) * Math.min(dist, range);
    const ty = skill.centeredOnPlayer ? p.y : p.y + (dy / dist) * Math.min(dist, range);

    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      const ex = enemy.x - tx, ey = enemy.y - ty;
      if (ex * ex + ey * ey < (skill.radius || 80) ** 2) {
        enemy.applyDamage(dmg);
        if (skill.slowAmount) {
          enemy.applyStatus('slow', skill.slowDuration || 0.5, skill.slowAmount);
        }
      }
    }

    // Visual effect
    this.effects.push({
      type: 'channel_area',
      x: tx, y: ty,
      radius: skill.radius || 80,
      element: skill.element,
      life: 0.1,
    });

    this._channelX = tx;
    this._channelY = ty;
  }

  stopChannel() {
    this._channeling = null;
  }

  get isChanneling() {
    return this._channeling !== null;
  }

  updateDelayed(dt) {
    for (const d of this.delayedEffects) {
      d.remaining -= dt;
      if (d.remaining <= 0 && !d.triggered) {
        d.triggered = true;
        this._applyAoeAtPoint(d.skill, d.x, d.y);
        EventBus.emit('effect:impact', { x: d.x, y: d.y, radius: d.skill.radius, element: d.skill.element });
        this.effects.push({
          type: 'aoe_impact',
          x: d.x, y: d.y,
          radius: d.skill.radius || 90,
          element: d.skill.element,
          life: 0.4,
        });
      }
    }
    this.delayedEffects = this.delayedEffects.filter(d => !d.triggered || d.remaining > -0.1);
  }

  updateEffects(dt) {
    for (const e of this.effects) e.life -= dt;
    this.effects = this.effects.filter(e => e.life > 0);
  }

  _castProjectile(skill, slotIndex, mouseX, mouseY) {
    const p = this.player;
    p.resource.spend(skill.manaCost);
    p.cooldowns[slotIndex] = skill.cooldown * (1 / (1 + p.totalAttackSpeedBonus));
    p.castCount++;

    const dx = mouseX - p.x, dy = mouseY - p.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;

    const dmg = skill.damage * (1 + p.totalDamageBonus) * this._arcaneBonus(p);

    const proj = new Projectile({
      x: p.x, y: p.y,
      dirX: dx / len, dirY: dy / len,
      speed: skill.projectileSpeed,
      range: skill.range,
      damage: dmg,
      radius: skill.projectileRadius || 7,
      element: skill.element,
      caster: p,
      skillId: skill.id,
      onHit: skill.impactRadius ? (enemy, proj) => {
        // AoE explosion on hit
        for (const e of this.enemies) {
          if (e === enemy || e.dead) continue;
          const ex = e.x - enemy.x, ey = e.y - enemy.y;
          if (ex * ex + ey * ey < skill.impactRadius ** 2) {
            e.applyDamage(dmg * 0.6);
          }
        }
        this.effects.push({ type: 'aoe_impact', x: enemy.x, y: enemy.y, radius: skill.impactRadius, element: skill.element, life: 0.3 });
      } : null,
    });

    if (skill.bounces) {
      proj._maxBounces = skill.bounces;
    }

    if (skill.bleedDps) {
      proj.onHit = (enemy) => {
        enemy.applyStatus('bleed', skill.bleedDuration || 4, skill.bleedDps || 25);
      };
    }

    this.projectiles.push(proj);

    EventBus.emit('skill:cast', { skill, player: p });
    return true;
  }

  _castCone(skill, slotIndex, mouseX, mouseY) {
    const p = this.player;
    p.resource.spend(skill.manaCost);
    p.cooldowns[slotIndex] = skill.cooldown * (1 / (1 + p.totalAttackSpeedBonus));
    p.castCount++;

    const dx = mouseX - p.x, dy = mouseY - p.y;
    const angle = Math.atan2(dy, dx);
    const halfAngle = (skill.coneAngle || 45) * Math.PI / 180;
    const range = skill.coneRange || 120;
    const dmg = skill.damage * (1 + p.totalDamageBonus) * this._arcaneBonus(p);

    let hitCount = 0;
    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      const ex = enemy.x - p.x, ey = enemy.y - p.y;
      const dist = Math.sqrt(ex * ex + ey * ey);
      if (dist > range + enemy.radius) continue;

      const enemyAngle = Math.atan2(ey, ex);
      const angleDiff = Math.abs(this._angleDiff(angle, enemyAngle));

      if (angleDiff <= halfAngle) {
        enemy.applyDamage(dmg);
        if (skill.bleedDps) {
          enemy.applyStatus('bleed', skill.bleedDuration || 4, skill.bleedDps);
        }
        hitCount++;
        p.consecutiveHits++;
      }
    }

    // Battle Momentum passive
    if (p.passive?.id === 'battle_momentum' && p.consecutiveHits >= 5) {
      for (let i = 0; i < p.cooldowns.length; i++) {
        p.cooldowns[i] = Math.max(0, p.cooldowns[i] - 1);
      }
      p.consecutiveHits = 0;
    }

    // Visual
    this.effects.push({
      type: 'cone',
      x: p.x, y: p.y,
      angle, halfAngle, range,
      element: skill.element,
      life: 0.15,
    });

    EventBus.emit('skill:cast', { skill, player: p });
    return true;
  }

  _castAoe(skill, slotIndex, mouseX, mouseY) {
    const p = this.player;
    p.resource.spend(skill.manaCost);
    p.cooldowns[slotIndex] = skill.cooldown * (1 / (1 + p.totalAttackSpeedBonus));
    p.castCount++;

    let tx = p.x, ty = p.y;
    if (!skill.centeredOnPlayer) {
      const dx = mouseX - p.x, dy = mouseY - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const range = skill.range || 500;
      tx = p.x + (dx / dist) * Math.min(dist, range);
      ty = p.y + (dy / dist) * Math.min(dist, range);
    }

    if (skill.delay) {
      // Telegraphed (meteor)
      this.delayedEffects.push({ skill, x: tx, y: ty, remaining: skill.delay, triggered: false });
      this.effects.push({ type: 'telegraph', x: tx, y: ty, radius: skill.radius, element: skill.element, life: skill.delay });
    } else {
      this._applyAoeAtPoint(skill, tx, ty);
      this.effects.push({ type: 'aoe_impact', x: tx, y: ty, radius: skill.radius || 80, element: skill.element, life: 0.35 });
    }

    EventBus.emit('skill:cast', { skill, player: p });
    return true;
  }

  _applyAoeAtPoint(skill, tx, ty) {
    const p = this.player;
    const dmg = (skill.damage || 0) * (1 + p.totalDamageBonus) * this._arcaneBonus(p);
    const r2 = (skill.radius || 80) ** 2;

    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      const ex = enemy.x - tx, ey = enemy.y - ty;
      if (ex * ex + ey * ey < r2) {
        enemy.applyDamage(dmg);
        if (skill.slowAmount) enemy.applyStatus('slow', skill.slowDuration || 2, skill.slowAmount);
        if (skill.knockback) {
          const dist = Math.sqrt(ex * ex + ey * ey) || 1;
          enemy.vx = (ex / dist) * skill.knockback;
          enemy.vy = (ey / dist) * skill.knockback;
          // Apply knockback movement
          enemy.x += enemy.vx * 0.2;
          enemy.y += enemy.vy * 0.2;
        }
        if (skill.stunDuration) enemy.applyStatus('stun', skill.stunDuration);
      }
    }
  }

  _castNova(skill, slotIndex) {
    const p = this.player;
    p.resource.spend(skill.manaCost);
    p.cooldowns[slotIndex] = skill.cooldown * (1 / (1 + p.totalAttackSpeedBonus));
    p.castCount++;

    const r2 = (skill.radius || 200) ** 2;
    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      const dx = enemy.x - p.x, dy = enemy.y - p.y;
      if (dx * dx + dy * dy < r2) {
        if (skill.hpPercentDamage) {
          const dmg = enemy.hp * skill.hpPercentDamage * this._arcaneBonus(p);
          enemy.applyDamage(dmg);
        } else {
          const dmg = (skill.damage || 0) * (1 + p.totalDamageBonus) * this._arcaneBonus(p);
          enemy.applyDamage(dmg);
        }
      }
    }

    this.effects.push({ type: 'nova', x: p.x, y: p.y, radius: skill.radius, element: skill.element, life: 0.4 });
    EventBus.emit('skill:cast', { skill, player: p });
    return true;
  }

  _castBuff(skill, slotIndex) {
    const p = this.player;
    p.resource.spend(skill.manaCost);
    p.cooldowns[slotIndex] = skill.cooldown;

    if (skill.shieldAmount) {
      p.addShield(skill.shieldAmount);
    }

    if (skill.damageBonus || skill.attackSpeedBonus || skill.speedBonus) {
      p.addBuff({
        damageBonus: skill.damageBonus || 0,
        attackSpeedBonus: skill.attackSpeedBonus || 0,
        speedBonus: skill.speedBonus || 0,
        duration: skill.buffDuration || 4,
      });
    }

    this.effects.push({ type: 'buff', x: p.x, y: p.y, element: skill.element, life: 0.5 });
    EventBus.emit('skill:cast', { skill, player: p });
    return true;
  }

  _startChannel(skill, slotIndex, mouseX, mouseY) {
    const p = this.player;
    if (!p.resource.canAfford(skill.manaCostPerSecond * 0.1)) return false;
    this._channeling = skill;
    p.cooldowns[slotIndex] = 0; // cooldown starts after channel ends
    return true;
  }

  _arcaneBonus(player) {
    // Arcane Surge passive: every 5th cast deals 50% bonus damage
    if (player.passive?.id === 'arcane_surge' && player.castCount % 5 === 0 && player.castCount > 0) {
      return 1.5;
    }
    return 1.0;
  }

  _angleDiff(a, b) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  drawEffects(ctx, camera) {
    for (const e of this.effects) {
      const alpha = Math.min(1, e.life * 4);
      const screen = camera.worldToScreen(e.x, e.y);

      const colorMap = {
        fire:      '#ff6622',
        cold:      '#44aaff',
        lightning: '#ffff66',
        arcane:    '#cc44ff',
        physical:  '#dddddd',
      };
      const color = colorMap[e.element] || '#ffffff';

      ctx.save();

      switch (e.type) {
        case 'aoe_impact':
          ctx.globalAlpha = alpha * 0.6;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(screen.x, screen.y, e.radius * (1.2 - e.life * 2), 0, Math.PI * 2);
          ctx.fill();
          break;

        case 'nova':
          ctx.globalAlpha = alpha * 0.5;
          ctx.strokeStyle = color;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(screen.x, screen.y, e.radius * (1 - e.life * 1.5 + 0.5), 0, Math.PI * 2);
          ctx.stroke();
          break;

        case 'cone':
          ctx.globalAlpha = alpha * 0.5;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(screen.x, screen.y);
          ctx.arc(screen.x, screen.y, e.range, e.angle - e.halfAngle, e.angle + e.halfAngle);
          ctx.closePath();
          ctx.fill();
          break;

        case 'channel_area':
          ctx.globalAlpha = alpha * 0.3;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(screen.x, screen.y, e.radius, 0, Math.PI * 2);
          ctx.fill();
          break;

        case 'telegraph':
          ctx.globalAlpha = 0.35;
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 4]);
          ctx.beginPath();
          ctx.arc(screen.x, screen.y, e.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          break;

        case 'buff':
          ctx.globalAlpha = alpha * 0.8;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(screen.x, screen.y, 30 * (1 - e.life), 0, Math.PI * 2);
          ctx.stroke();
          break;
      }

      ctx.restore();
    }
  }
}
