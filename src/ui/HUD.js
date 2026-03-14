import { CANVAS_WIDTH, CANVAS_HEIGHT, SIDEBAR_WIDTH, RARITY_COLOR } from '../constants.js';
import { SKILLS } from '../skills/SkillData.js';

const SKILL_BAR_Y = CANVAS_HEIGHT - 72;
const SKILL_SLOT_SIZE = 56;
const SKILL_LABELS = ['LMB', 'RMB', '1', '2'];

export default class HUD {
  constructor(player, killTracker) {
    this.player = player;
    this.killTracker = killTracker;
    this._runTime = 0;
    this._notifications = []; // { text, color, life }
  }

  update(dt) {
    this._runTime += dt;
    this._notifications = this._notifications.filter(n => {
      n.life -= dt;
      return n.life > 0;
    });
  }

  addNotification(text, color = '#ffffff') {
    this._notifications.push({ text, color, life: 3.0 });
  }

  draw(ctx) {
    const p = this.player;
    const playAreaWidth = CANVAS_WIDTH - SIDEBAR_WIDTH;

    // ── Skill Bar ──────────────────────────────────────────
    const totalWidth = p.skills.length * SKILL_SLOT_SIZE + (p.skills.length - 1) * 8;
    const startX = (playAreaWidth - totalWidth) / 2;

    for (let i = 0; i < p.skills.length; i++) {
      const skill = p.skills[i];
      const sx = startX + i * (SKILL_SLOT_SIZE + 8);
      const sy = SKILL_BAR_Y;
      const cd = p.cooldowns[i];
      const maxCd = skill.cooldown || 1;

      // Slot background
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1.5;
      ctx.fillRect(sx, sy, SKILL_SLOT_SIZE, SKILL_SLOT_SIZE);
      ctx.strokeRect(sx, sy, SKILL_SLOT_SIZE, SKILL_SLOT_SIZE);

      // Skill color indicator
      const elemColor = {
        fire: '#ff6622', cold: '#44aaff', lightning: '#ffff44',
        arcane: '#cc44ff', physical: '#dddddd',
      }[skill.element] || '#ffffff';

      ctx.fillStyle = elemColor + '55';
      ctx.fillRect(sx + 2, sy + 2, SKILL_SLOT_SIZE - 4, SKILL_SLOT_SIZE - 4);

      // Skill name (abbreviated)
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px Courier New';
      ctx.textAlign = 'center';
      const name = skill.name.length > 8 ? skill.name.slice(0, 7) + '.' : skill.name;
      ctx.fillText(name, sx + SKILL_SLOT_SIZE / 2, sy + SKILL_SLOT_SIZE / 2 + 4);

      // Cooldown overlay
      if (cd > 0) {
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        const cdHeight = SKILL_SLOT_SIZE * (cd / maxCd);
        ctx.fillRect(sx, sy + SKILL_SLOT_SIZE - cdHeight, SKILL_SLOT_SIZE, cdHeight);

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText(cd.toFixed(1), sx + SKILL_SLOT_SIZE / 2, sy + SKILL_SLOT_SIZE / 2 + 5);
      }

      // Keybind label
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = '9px Courier New';
      ctx.textAlign = 'left';
      ctx.fillText(SKILL_LABELS[i], sx + 3, sy + 11);
    }

    // ── Resource Bar ────────────────────────────────────────
    const res = p.resource;
    const barW = totalWidth;
    const barH = 8;
    const barX = startX;
    const barY = SKILL_BAR_Y - 14;

    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = '#4488ff';
    ctx.fillRect(barX, barY, barW * (res.current / res.max), barH);
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    // Mana label
    ctx.fillStyle = '#aac4ff';
    ctx.font = '9px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.floor(res.current)} / ${res.max}`, barX + barW / 2, barY - 2);

    // ── HP Bar (top left) ────────────────────────────────────
    const hpBarX = 16, hpBarY = 16;
    const hpBarW = 200, hpBarH = 16;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(hpBarX, hpBarY, hpBarW, hpBarH);
    const hpPct = p.hp / p.maxHp;
    const hpColor = hpPct > 0.5 ? '#44dd44' : hpPct > 0.25 ? '#ddaa22' : '#dd2222';
    ctx.fillStyle = hpColor;
    ctx.fillRect(hpBarX, hpBarY, hpBarW * hpPct, hpBarH);
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.strokeRect(hpBarX, hpBarY, hpBarW, hpBarH);

    // Shield overlay
    if (p.shield > 0) {
      ctx.fillStyle = 'rgba(200,200,255,0.5)';
      ctx.fillRect(hpBarX, hpBarY, hpBarW * Math.min(1, p.shield / p.maxHp), hpBarH);
    }

    ctx.fillStyle = '#fff';
    ctx.font = '11px Courier New';
    ctx.textAlign = 'left';
    ctx.fillText(`HP: ${Math.ceil(p.hp)} / ${p.maxHp}`, hpBarX + 4, hpBarY + 12);

    // ── Kill Counter ────────────────────────────────────────
    const kills = this.killTracker;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(hpBarX, hpBarY + 24, 200, 16);
    ctx.fillStyle = '#aaaaee';
    ctx.font = '11px Courier New';
    ctx.textAlign = 'left';
    ctx.fillText(`Kills: ${kills.current} / ${kills.total}`, hpBarX + 4, hpBarY + 36);

    // Kill progress bar
    const killPct = kills.total > 0 ? kills.current / kills.total : 0;
    ctx.fillStyle = '#5555cc';
    ctx.fillRect(hpBarX, hpBarY + 40, 200 * killPct, 4);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.strokeRect(hpBarX, hpBarY + 40, 200, 4);

    // ── Timer ───────────────────────────────────────────────
    const mins = Math.floor(this._runTime / 60);
    const secs = Math.floor(this._runTime % 60);
    const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;
    ctx.fillStyle = '#cccccc';
    ctx.font = '18px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText(timeStr, playAreaWidth / 2, 24);

    // ── Passive Info ────────────────────────────────────────
    if (p.passive) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(hpBarX, hpBarY + 54, 200, 14);
      ctx.fillStyle = '#cc88ff';
      ctx.font = '10px Courier New';
      ctx.textAlign = 'left';
      ctx.fillText(`⚡ ${p.passive.name}`, hpBarX + 4, hpBarY + 65);
    }

    // Dash cooldown indicator
    if (p.dashCooldown > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(startX - 70, SKILL_BAR_Y, 58, SKILL_SLOT_SIZE);
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.strokeRect(startX - 70, SKILL_BAR_Y, 58, SKILL_SLOT_SIZE);
      ctx.fillStyle = '#aaaaff';
      ctx.font = '9px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText('DASH', startX - 41, SKILL_BAR_Y + 20);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px Courier New';
      ctx.fillText(p.dashCooldown.toFixed(1), startX - 41, SKILL_BAR_Y + 38);
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(startX - 70, SKILL_BAR_Y, 58, SKILL_SLOT_SIZE);
      ctx.strokeStyle = 'rgba(100,200,100,0.5)';
      ctx.strokeRect(startX - 70, SKILL_BAR_Y, 58, SKILL_SLOT_SIZE);
      ctx.fillStyle = '#88ff88';
      ctx.font = '9px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText('DASH', startX - 41, SKILL_BAR_Y + 20);
      ctx.fillStyle = '#88ff88';
      ctx.font = 'bold 13px Courier New';
      ctx.fillText('READY', startX - 41, SKILL_BAR_Y + 38);
    }

    // ── Notifications ───────────────────────────────────────
    let notifY = CANVAS_HEIGHT / 2 - 60;
    for (const n of this._notifications) {
      const alpha = Math.min(1, n.life * 2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = n.color;
      ctx.font = 'bold 18px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText(n.text, playAreaWidth / 2, notifY);
      ctx.restore();
      notifY += 26;
    }
  }
}
