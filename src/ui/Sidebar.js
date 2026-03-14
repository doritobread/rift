import { CANVAS_WIDTH, CANVAS_HEIGHT, SIDEBAR_WIDTH } from '../constants.js';

export default class Sidebar {
  constructor() {
    this.players = []; // { name, classId, color, killPct, bossHp, bossMaxHp, bossActive, time, finished, abandoned }
    this.events = [];  // { text, color, timestamp, life }
    this._bossActive = false;
    this._localKillPct = 0;
    this._localTime = 0;
  }

  update(dt, localPlayer, killTracker, runTime) {
    this._localKillPct = killTracker.total > 0 ? killTracker.current / killTracker.total : 0;
    this._localTime = runTime;

    // Tick event life
    this.events = this.events.filter(e => {
      e.life -= dt;
      return e.life > 0;
    });
  }

  addEvent(text, color = '#ffffff') {
    this.events.push({ text, color, life: 5.0 });
  }

  draw(ctx, player, activeBoss) {
    const x = CANVAS_WIDTH - SIDEBAR_WIDTH;
    const w = SIDEBAR_WIDTH;
    const h = CANVAS_HEIGHT;

    // Background
    ctx.fillStyle = 'rgba(10, 10, 20, 0.92)';
    ctx.fillRect(x, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();

    let cy = 16;

    // Title
    ctx.fillStyle = '#8888cc';
    ctx.font = 'bold 13px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('LIVE STANDINGS', x + w / 2, cy + 12);
    cy += 28;

    // Divider
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.moveTo(x + 10, cy);
    ctx.lineTo(x + w - 10, cy);
    ctx.stroke();
    cy += 10;

    // ── Local player entry ──────────────────────────────────
    this._drawPlayerEntry(ctx, x, cy, w, {
      name: player.classDef.name,
      color: player.classDef.color,
      killPct: this._localKillPct,
      time: this._localTime,
      isLocal: true,
    });
    cy += 70;

    // Divider
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.moveTo(x + 10, cy);
    ctx.lineTo(x + w - 10, cy);
    ctx.stroke();
    cy += 10;

    // Placeholder slots for multiplayer opponents
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.font = '10px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('— Multiplayer: Coming Soon —', x + w / 2, cy + 12);
    cy += 30;

    // ── Active boss HP ──────────────────────────────────────
    if (activeBoss && !activeBoss.dead && !activeBoss._entering) {
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.moveTo(x + 10, cy);
      ctx.lineTo(x + w - 10, cy);
      ctx.stroke();
      cy += 10;

      const bossLabel = activeBoss.isLesserGuardian ? 'LESSER GUARDIAN' : 'FINAL GUARDIAN';
      const bossColor = activeBoss.isLesserGuardian ? '#ff8833' : '#ff3333';

      ctx.fillStyle = bossColor;
      ctx.font = 'bold 10px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText(bossLabel, x + w / 2, cy + 12);
      cy += 16;

      // Boss HP bar
      const bpct = activeBoss.hp / activeBoss.maxHp;
      const bw = w - 24;
      const bx = x + 12;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(bx, cy, bw, 10);
      ctx.fillStyle = bossColor;
      ctx.fillRect(bx, cy, bw * bpct, 10);
      ctx.strokeStyle = bossColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, cy, bw, 10);
      cy += 22;
    }

    // ── Event log ───────────────────────────────────────────
    if (this.events.length > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.beginPath();
      ctx.moveTo(x + 10, cy);
      ctx.lineTo(x + w - 10, cy);
      ctx.stroke();
      cy += 8;

      ctx.font = '10px Courier New';
      ctx.textAlign = 'left';
      for (const ev of this.events.slice(-5)) {
        const alpha = Math.min(1, ev.life);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = ev.color;
        ctx.fillText(ev.text, x + 8, cy + 12);
        ctx.restore();
        cy += 16;
      }
    }

    // ── Timer (bottom of sidebar) ────────────────────────────
    const mins = Math.floor(this._localTime / 60);
    const secs = Math.floor(this._localTime % 60);
    ctx.fillStyle = '#aaaaaa';
    ctx.font = '12px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText(`${mins}:${secs.toString().padStart(2, '0')}`, x + w / 2, h - 16);
  }

  _drawPlayerEntry(ctx, x, cy, w, data) {
    const pad = 10;
    const entryH = 60;

    // Background
    ctx.fillStyle = data.isLocal ? 'rgba(80,80,180,0.2)' : 'rgba(40,40,60,0.3)';
    ctx.fillRect(x + pad, cy, w - pad * 2, entryH);

    // Name
    ctx.fillStyle = data.color || '#ffffff';
    ctx.font = `bold 12px Courier New`;
    ctx.textAlign = 'left';
    ctx.fillText((data.isLocal ? '▶ ' : '') + data.name, x + pad + 6, cy + 16);

    // Kill progress bar
    const barW = w - pad * 2 - 12;
    const barH = 8;
    const barX = x + pad + 6;
    const barY = cy + 24;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = data.color || '#6666ff';
    ctx.fillRect(barX, barY, barW * Math.min(1, data.killPct), barH);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.strokeRect(barX, barY, barW, barH);

    // Kill % text
    ctx.fillStyle = '#cccccc';
    ctx.font = '10px Courier New';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.floor(data.killPct * 100)}%`, x + w - pad - 6, cy + 50);

    // Time
    const m = Math.floor(data.time / 60);
    const s = Math.floor(data.time % 60);
    ctx.fillStyle = '#888888';
    ctx.font = '10px Courier New';
    ctx.textAlign = 'left';
    ctx.fillText(`${m}:${s.toString().padStart(2, '0')}`, x + pad + 6, cy + 50);
  }
}
