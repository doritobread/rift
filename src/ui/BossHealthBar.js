import { CANVAS_WIDTH, SIDEBAR_WIDTH } from '../constants.js';

export default class BossHealthBar {
  constructor() {
    this.boss = null;
    this._visible = false;
    this._fadeIn = 0;
  }

  show(boss) {
    this.boss = boss;
    this._visible = true;
    this._fadeIn = 0;
  }

  hide() {
    this._visible = false;
    this.boss = null;
  }

  update(dt) {
    if (this._visible) {
      this._fadeIn = Math.min(1, this._fadeIn + dt * 3);
    }
  }

  draw(ctx) {
    if (!this._visible || !this.boss) return;

    const playWidth = CANVAS_WIDTH - SIDEBAR_WIDTH;
    const barW = playWidth - 120;
    const barH = 24;
    const barX = 60;
    const barY = 60;
    const pct = this.boss.hp / this.boss.maxHp;

    ctx.save();
    ctx.globalAlpha = this._fadeIn;

    // Label
    const isLesser = this.boss.isLesserGuardian;
    const label = isLesser ? 'LESSER GUARDIAN' : 'FINAL GUARDIAN';
    const labelColor = isLesser ? '#ff8833' : '#ff3333';

    ctx.fillStyle = labelColor;
    ctx.font = 'bold 13px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText(label, barX + barW / 2, barY - 6);

    // Background
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(barX, barY, barW, barH);

    // HP fill
    const fillColor = isLesser ? '#cc6622' : '#cc2222';
    ctx.fillStyle = fillColor;
    ctx.fillRect(barX, barY, barW * pct, barH);

    // Phase 2 marker (at 50%)
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(barX + barW * 0.5, barY);
    ctx.lineTo(barX + barW * 0.5, barY + barH);
    ctx.stroke();

    // Border
    ctx.strokeStyle = labelColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barW, barH);

    // HP text
    ctx.fillStyle = '#fff';
    ctx.font = '11px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.ceil(this.boss.hp)} / ${this.boss.maxHp}`, barX + barW / 2, barY + 16);

    ctx.restore();
  }
}
