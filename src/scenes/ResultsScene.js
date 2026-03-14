import { CANVAS_WIDTH, CANVAS_HEIGHT, RARITY_COLOR } from '../constants.js';

export default class ResultsScene {
  constructor(sceneManager, results) {
    this._sm = sceneManager;
    this.results = results;
    // results: { time, kills, totalMobs, items, won, playerClass }
    this._alpha = 0;
    this._buttons = [];
  }

  onEnter() {
    this._alpha = 0;
  }

  update(dt) {
    this._alpha = Math.min(1, this._alpha + dt * 2);
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this._alpha;

    // Dark overlay
    ctx.fillStyle = 'rgba(5,5,15,0.95)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const r = this.results;
    const cx = CANVAS_WIDTH / 2;

    // Result header
    if (r.won) {
      ctx.fillStyle = '#ffdd44';
      ctx.font = 'bold 52px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText('VICTORY', cx, 100);

      ctx.fillStyle = '#aaaaaa';
      ctx.font = '16px Courier New';
      ctx.fillText('Final Guardian slain.', cx, 130);
    } else {
      ctx.fillStyle = '#cc4444';
      ctx.font = 'bold 52px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText('FALLEN', cx, 100);
    }

    // Stats
    const mins = Math.floor(r.time / 60);
    const secs = Math.floor(r.time % 60);
    const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;

    ctx.fillStyle = '#ccccee';
    ctx.font = '18px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText(`Clear Time: ${timeStr}`, cx, 180);

    const killPct = r.totalMobs > 0 ? Math.floor((r.kills / r.totalMobs) * 100) : 0;
    ctx.fillText(`Kills: ${r.kills} / ${r.totalMobs}  (${killPct}%)`, cx, 210);
    ctx.fillText(`Items Found: ${r.items.length}`, cx, 240);

    // Item list
    if (r.items.length > 0) {
      ctx.fillStyle = '#888899';
      ctx.font = '13px Courier New';
      ctx.fillText('LOOT THIS RUN:', cx, 285);

      const maxShow = Math.min(8, r.items.length);
      const colW = 220;
      const cols = 2;
      const rows = Math.ceil(maxShow / cols);

      for (let i = 0; i < maxShow; i++) {
        const item = r.items[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        const ix = cx - colW + col * colW + colW / 2;
        const iy = 310 + row * 22;

        ctx.fillStyle = RARITY_COLOR[item.rarity] || '#fff';
        ctx.font = '12px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText(`${item.name}  [${item.slot}]`, ix, iy);
      }

      if (r.items.length > maxShow) {
        ctx.fillStyle = '#556677';
        ctx.font = '11px Courier New';
        ctx.fillText(`...and ${r.items.length - maxShow} more`, cx, 310 + rows * 22 + 10);
      }
    }

    // Buttons
    this._buttons = [];

    const btn1X = cx - 220, btn1Y = CANVAS_HEIGHT - 80;
    ctx.fillStyle = 'rgba(60,60,120,0.8)';
    ctx.fillRect(btn1X, btn1Y, 180, 44);
    ctx.strokeStyle = '#8888cc';
    ctx.lineWidth = 2;
    ctx.strokeRect(btn1X, btn1Y, 180, 44);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('Play Again', btn1X + 90, btn1Y + 28);

    const btn2X = cx + 40, btn2Y = CANVAS_HEIGHT - 80;
    ctx.fillStyle = 'rgba(40,40,60,0.8)';
    ctx.fillRect(btn2X, btn2Y, 180, 44);
    ctx.strokeStyle = '#556677';
    ctx.lineWidth = 2;
    ctx.strokeRect(btn2X, btn2Y, 180, 44);
    ctx.fillStyle = '#aaa';
    ctx.font = 'bold 14px Courier New';
    ctx.fillText('Main Menu', btn2X + 90, btn2Y + 28);

    this._buttons = [
      { x: btn1X, y: btn1Y, w: 180, h: 44, onClick: () => this._playAgain() },
      { x: btn2X, y: btn2Y, w: 180, h: 44, onClick: () => this._mainMenu() },
    ];

    ctx.restore();
  }

  _playAgain() {
    // Pop back to main menu — player will re-configure
    this._mainMenu();
  }

  _mainMenu() {
    const MainMenuScene = window.__MainMenuScene;
    if (MainMenuScene) {
      this._sm.replace(new MainMenuScene(this._sm));
    }
  }

  handleClick(mx, my) {
    if (this._alpha < 0.5) return;
    for (const btn of this._buttons) {
      if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
        btn.onClick();
        break;
      }
    }
  }
}
