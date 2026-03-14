import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants.js';
import { CLASSES } from '../classes/ClassDefinitions.js';
import { SKILLS } from '../skills/SkillData.js';
import InputManager from '../core/InputManager.js';

export default class MainMenuScene {
  constructor(sceneManager) {
    this._sm = sceneManager;
    this._selectedClass = null;
    this._selectedSkills = [];
    this._phase = 'class_select'; // 'class_select' | 'skill_select' | 'seed_input'
    this._seed = 'rift-' + Date.now().toString(36);
    this._hoveredSkill = null;
    this._skillPool = [];
    this._buttons = [];
    this._seedInput = false;
    this._seedBuffer = '';
  }

  onEnter() {
    this._phase = 'class_select';
    this._selectedClass = null;
    this._selectedSkills = [];
  }

  update(dt) {
    // Mouse clicks are handled in draw via hit detection
  }

  draw(ctx) {
    // Background
    ctx.fillStyle = '#080812';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Scanlines effect
    ctx.save();
    ctx.globalAlpha = 0.04;
    ctx.fillStyle = '#ffffff';
    for (let y = 0; y < CANVAS_HEIGHT; y += 4) {
      ctx.fillRect(0, y, CANVAS_WIDTH, 1);
    }
    ctx.restore();

    // Title
    ctx.fillStyle = '#9966ff';
    ctx.font = 'bold 64px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('rift!', CANVAS_WIDTH / 2, 90);

    ctx.fillStyle = '#556688';
    ctx.font = '14px Courier New';
    ctx.fillText('Race your friends through your own dungeon.', CANVAS_WIDTH / 2, 116);

    if (this._phase === 'class_select') {
      this._drawClassSelect(ctx);
    } else if (this._phase === 'skill_select') {
      this._drawSkillSelect(ctx);
    }
  }

  _drawClassSelect(ctx) {
    ctx.fillStyle = '#aaaacc';
    ctx.font = 'bold 18px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('Choose your class', CANVAS_WIDTH / 2, 160);

    const classIds = Object.keys(CLASSES);
    const cardW = 280, cardH = 220;
    const gap = 60;
    const totalW = classIds.length * cardW + (classIds.length - 1) * gap;
    const startX = (CANVAS_WIDTH - totalW) / 2;
    const cardY = 200;

    this._buttons = [];

    for (let i = 0; i < classIds.length; i++) {
      const cls = CLASSES[classIds[i]];
      const cx = startX + i * (cardW + gap);

      const isHovered = this._mouseInRect(cx, cardY, cardW, cardH);

      // Card bg
      ctx.fillStyle = isHovered ? 'rgba(80,60,160,0.5)' : 'rgba(30,30,60,0.7)';
      ctx.fillRect(cx, cardY, cardW, cardH);
      ctx.strokeStyle = isHovered ? cls.color : 'rgba(100,100,180,0.5)';
      ctx.lineWidth = isHovered ? 2.5 : 1.5;
      ctx.strokeRect(cx, cardY, cardW, cardH);

      // Class color dot
      ctx.fillStyle = cls.color;
      ctx.beginPath();
      ctx.arc(cx + cardW / 2, cardY + 50, 28, 0, Math.PI * 2);
      ctx.fill();

      // Class name
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText(cls.name, cx + cardW / 2, cardY + 104);

      // Fantasy
      ctx.fillStyle = '#aaaacc';
      ctx.font = '11px Courier New';
      ctx.textAlign = 'center';
      const lines = this._wrapText(cls.fantasy, cardW - 30);
      for (let l = 0; l < lines.length; l++) {
        ctx.fillText(lines[l], cx + cardW / 2, cardY + 128 + l * 16);
      }

      // Dash type
      ctx.fillStyle = cls.dashBehavior === 'TELEPORT' ? '#cc88ff' : '#88cc88';
      ctx.font = '11px Courier New';
      ctx.fillText(
        cls.dashBehavior === 'TELEPORT' ? '✦ Mana Teleport' : '✦ Free Dash',
        cx + cardW / 2, cardY + 185
      );

      this._buttons.push({
        x: cx, y: cardY, w: cardW, h: cardH,
        onClick: () => this._selectClass(cls),
      });
    }

    // Seed input
    const seedY = 460;
    ctx.fillStyle = '#556688';
    ctx.font = '12px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('Seed:', CANVAS_WIDTH / 2 - 120, seedY + 16);

    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(CANVAS_WIDTH / 2 - 90, seedY, 220, 24);
    ctx.strokeStyle = 'rgba(100,100,200,0.5)';
    ctx.strokeRect(CANVAS_WIDTH / 2 - 90, seedY, 220, 24);
    ctx.fillStyle = '#aaccff';
    ctx.font = '12px Courier New';
    ctx.textAlign = 'left';
    ctx.fillText(this._seed, CANVAS_WIDTH / 2 - 86, seedY + 16);

    this._buttons.push({
      x: CANVAS_WIDTH / 2 - 90, y: seedY, w: 220, h: 24,
      onClick: () => {
        const s = prompt('Enter seed:', this._seed);
        if (s !== null && s.trim()) this._seed = s.trim();
      },
    });

    ctx.fillStyle = '#446688';
    ctx.font = '11px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('(click to change)', CANVAS_WIDTH / 2, seedY + 40);
  }

  _drawSkillSelect(ctx) {
    const cls = this._selectedClass;

    ctx.fillStyle = cls.color;
    ctx.font = 'bold 20px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText(`${cls.name} — Choose 4 Skills`, CANVAS_WIDTH / 2, 158);

    ctx.fillStyle = '#888899';
    ctx.font = '12px Courier New';
    ctx.fillText(`Selected: ${this._selectedSkills.length} / 4`, CANVAS_WIDTH / 2, 178);

    const pool = cls.skillPool.map(id => SKILLS[id]);
    const cols = 4, rows = 2;
    const cardW = 200, cardH = 130;
    const gapX = 20, gapY = 16;
    const totalW = cols * cardW + (cols - 1) * gapX;
    const startX = (CANVAS_WIDTH - totalW) / 2;
    const startY = 200;

    this._buttons = [];

    for (let i = 0; i < pool.length; i++) {
      const skill = pool[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = startX + col * (cardW + gapX);
      const cy = startY + row * (cardH + gapY);

      const isSelected = this._selectedSkills.includes(skill.id);
      const isHovered = this._mouseInRect(cx, cy, cardW, cardH);
      const elemColor = {
        fire: '#ff6622', cold: '#44aaff', lightning: '#ffff44',
        arcane: '#cc44ff', physical: '#dddddd',
      }[skill.element] || '#ffffff';

      // Card bg
      if (isSelected) {
        ctx.fillStyle = 'rgba(60,120,60,0.6)';
      } else if (isHovered) {
        ctx.fillStyle = 'rgba(60,60,120,0.5)';
      } else {
        ctx.fillStyle = 'rgba(20,20,40,0.7)';
      }
      ctx.fillRect(cx, cy, cardW, cardH);

      ctx.strokeStyle = isSelected ? '#44ff44' : (isHovered ? elemColor : 'rgba(80,80,120,0.5)');
      ctx.lineWidth = isSelected ? 2 : 1.5;
      ctx.strokeRect(cx, cy, cardW, cardH);

      // Element bar
      ctx.fillStyle = elemColor + '44';
      ctx.fillRect(cx, cy, cardW, 5);

      // Skill name
      ctx.fillStyle = '#fff';
      ctx.font = `bold 13px Courier New`;
      ctx.textAlign = 'center';
      ctx.fillText(skill.name, cx + cardW / 2, cy + 24);

      // Shape badge
      ctx.fillStyle = elemColor + 'aa';
      ctx.font = '9px Courier New';
      ctx.fillText(skill.shape, cx + cardW / 2, cy + 38);

      // Desc
      ctx.fillStyle = '#999';
      ctx.font = '10px Courier New';
      const descLines = this._wrapText(skill.desc, cardW - 16);
      for (let l = 0; l < Math.min(3, descLines.length); l++) {
        ctx.fillText(descLines[l], cx + cardW / 2, cy + 56 + l * 14);
      }

      // Stats
      ctx.fillStyle = '#7788aa';
      ctx.font = '9px Courier New';
      const mana = skill.manaCost || (skill.manaCostPerSecond ? `${skill.manaCostPerSecond}/s` : '—');
      const cd = skill.cooldown ? `${skill.cooldown}s` : '—';
      ctx.fillText(`Mana: ${mana}  CD: ${cd}`, cx + cardW / 2, cy + cardH - 12);

      // Selected checkmark
      if (isSelected) {
        ctx.fillStyle = '#44ff44';
        ctx.font = 'bold 14px Courier New';
        ctx.textAlign = 'right';
        ctx.fillText('✓', cx + cardW - 8, cy + 20);
      }

      this._buttons.push({
        x: cx, y: cy, w: cardW, h: cardH,
        onClick: () => this._toggleSkill(skill.id),
      });
    }

    // Start button
    const startBtnW = 200, startBtnH = 44;
    const startBtnX = CANVAS_WIDTH / 2 - startBtnW / 2;
    const startBtnY = CANVAS_HEIGHT - 70;
    const canStart = this._selectedSkills.length === 4;

    ctx.fillStyle = canStart ? 'rgba(60,120,60,0.8)' : 'rgba(40,40,60,0.4)';
    ctx.fillRect(startBtnX, startBtnY, startBtnW, startBtnH);
    ctx.strokeStyle = canStart ? '#44ff44' : '#446644';
    ctx.lineWidth = 2;
    ctx.strokeRect(startBtnX, startBtnY, startBtnW, startBtnH);
    ctx.fillStyle = canStart ? '#ffffff' : '#446644';
    ctx.font = 'bold 16px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('ENTER THE RIFT', startBtnX + startBtnW / 2, startBtnY + 28);

    if (canStart) {
      this._buttons.push({
        x: startBtnX, y: startBtnY, w: startBtnW, h: startBtnH,
        onClick: () => this._startRun(),
      });
    }

    // Back button
    ctx.fillStyle = '#334';
    ctx.fillRect(40, CANVAS_HEIGHT - 56, 100, 36);
    ctx.strokeStyle = '#556';
    ctx.strokeRect(40, CANVAS_HEIGHT - 56, 100, 36);
    ctx.fillStyle = '#aaa';
    ctx.font = '13px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('← Back', 90, CANVAS_HEIGHT - 32);

    this._buttons.push({
      x: 40, y: CANVAS_HEIGHT - 56, w: 100, h: 36,
      onClick: () => { this._phase = 'class_select'; this._selectedSkills = []; },
    });
  }

  _selectClass(cls) {
    this._selectedClass = cls;
    this._selectedSkills = [];
    this._phase = 'skill_select';
  }

  _toggleSkill(skillId) {
    const idx = this._selectedSkills.indexOf(skillId);
    if (idx !== -1) {
      this._selectedSkills.splice(idx, 1);
    } else if (this._selectedSkills.length < 4) {
      this._selectedSkills.push(skillId);
    }
  }

  _startRun() {
    const RunScene = window.__RunScene;
    if (!RunScene) return;

    const skills = this._selectedSkills.map(id => SKILLS[id]);
    this._sm.replace(new RunScene(
      this._sm,
      this._selectedClass,
      skills,
      this._seed
    ));
  }

  handleClick(mx, my) {
    for (const btn of this._buttons) {
      if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
        btn.onClick();
        break;
      }
    }
  }

  _mouseInRect(x, y, w, h) {
    const m = InputManager.mouse;
    // mouse is in screen space for menu
    return false; // will be updated by handleClick
  }

  _wrapText(text, maxWidth) {
    // Simple word-wrap at character estimate
    const charsPerLine = Math.floor(maxWidth / 7);
    const words = text.split(' ');
    const lines = [];
    let current = '';
    for (const word of words) {
      if ((current + ' ' + word).trim().length > charsPerLine) {
        if (current) lines.push(current);
        current = word;
      } else {
        current = (current + ' ' + word).trim();
      }
    }
    if (current) lines.push(current);
    return lines;
  }
}
