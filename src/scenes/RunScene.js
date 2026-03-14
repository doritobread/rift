import { CANVAS_WIDTH, CANVAS_HEIGHT, SIDEBAR_WIDTH, KEY } from '../constants.js';
import Camera from '../core/Camera.js';
import InputManager from '../core/InputManager.js';
import EventBus from '../core/EventBus.js';

import { generateMap } from '../world/MapGenerator.js';

import Player from '../entities/Player.js';
import Enemy from '../entities/Enemy.js';
import Boss from '../entities/Boss.js';
import Projectile from '../entities/Projectile.js';
import PickupItem from '../entities/PickupItem.js';

import SkillEngine from '../skills/SkillEngine.js';
import PassiveSystem from '../passives/PassiveSystem.js';

import HUD from '../ui/HUD.js';
import BossHealthBar from '../ui/BossHealthBar.js';
import Sidebar from '../ui/Sidebar.js';

import { rollEnemyDrops } from '../loot/LootTable.js';
import ResultsScene from './ResultsScene.js';

// Enemy type templates
const ENEMY_TYPES = [
  { hp: 40,  speed: 85,  damage: 8,  radius: 13, attackCooldown: 1.2, aggroRange: 240, attackRange: 35, color: '#cc4444', xpValue: 1 },
  { hp: 70,  speed: 70,  damage: 12, radius: 16, attackCooldown: 1.5, aggroRange: 200, attackRange: 40, color: '#884444', xpValue: 2 },
  { hp: 25,  speed: 130, damage: 6,  radius: 10, attackCooldown: 0.8, aggroRange: 280, attackRange: 28, color: '#cc6644', xpValue: 1 },
];

const ELITE_TEMPLATE = { hp: 200, speed: 75, damage: 18, radius: 18, attackCooldown: 1.0, aggroRange: 300, attackRange: 45, isElite: true, color: '#aa44cc', xpValue: 5 };

const LESSER_BOSS_TEMPLATE = { hp: 450, speed: 65, damage: 22, radius: 28, attackCooldown: 0.9, aggroRange: 400, attackRange: 55, isLesserGuardian: true, color: '#e87820' };
const FINAL_BOSS_TEMPLATE  = { hp: 900, speed: 55, damage: 30, radius: 34, attackCooldown: 0.8, aggroRange: 500, attackRange: 60, isFinalGuardian: true,  color: '#cc2020' };

export default class RunScene {
  constructor(sceneManager, classDef, selectedSkills, seed) {
    this._sm = sceneManager;
    this._classDef = classDef;
    this._selectedSkills = selectedSkills;
    this._seed = seed;

    this._camera = new Camera();
    this._rooms = [];
    this._spine = [];
    this._enemies = [];
    this._projectiles = [];
    this._pickups = [];

    this._player = null;
    this._skillEngine = null;
    this._passiveSystem = null;

    this._activeBoss = null;
    this._lesserBossSpawned = false;
    this._finalBossSpawned = false;
    this._lesserBossDead = false;

    this._killTracker = { current: 0, total: 0 };
    this._runTime = 0;
    this._collectedItems = [];

    this._hud = null;
    this._bossBar = null;
    this._sidebar = null;

    this._hitStopTimer = 0;
    this._hitStopDuration = 0.07; // seconds (~4 frames)

    this._state = 'playing'; // 'playing' | 'passive_draft' | 'passive_choice' | 'won' | 'dead'

    // Passive draft overlay
    this._draftOptions = [];
    this._passiveChoiceData = null;
    this._pathBOptions = [];
    this._pathBSelected = false;
    this._choiceButtons = [];

    // Overlay fade for win
    this._winAlpha = 0;
    this._winDelay = 0;

    this._channelSkillIndex = -1;
    this._boundListeners = [];
  }

  onEnter() {
    EventBus.clear();
    this._setup();
    this._registerEvents();
  }

  onExit() {
    for (const [evt, fn] of this._boundListeners) EventBus.off(evt, fn);
    this._boundListeners = [];
    EventBus.clear();
  }

  _setup() {
    // Generate map
    const map = generateMap(this._seed, 7);
    this._rooms = map.rooms;
    this._spine = map.spine;
    this._lesserBossRoom = map.lesserBossRoom;
    this._finalBossRoom = map.finalBossRoom;
    this._mapBounds = map.bounds;
    this._totalMobSlots = map.totalMobSlots;

    // Spawn player in spawn room center
    const spawnRoom = map.spawnRoom;
    const px = spawnRoom.worldX + spawnRoom.widthPx / 2;
    const py = spawnRoom.worldY + spawnRoom.heightPx / 2;

    this._player = new Player(px, py, this._classDef, this._selectedSkills, null);
    this._player.maxHp = this._classDef.baseHp;
    this._player.hp = this._classDef.baseHp;

    this._skillEngine = new SkillEngine(this._player, this._projectiles, this._enemies);
    this._passiveSystem = new PassiveSystem(this._player);

    // Camera
    this._camera.snap(px, py);
    this._camera.setBounds(
      this._mapBounds.minX, this._mapBounds.minY,
      this._mapBounds.maxX, this._mapBounds.maxY
    );
    InputManager.setCamera(this._camera);

    // Spawn enemies in all mob-eligible rooms
    this._spawnInitialEnemies();
    this._killTracker.total = this._enemies.length;

    // UI
    this._hud = new HUD(this._player, this._killTracker);
    this._bossBar = new BossHealthBar();
    this._sidebar = new Sidebar();

    // Start with passive draft
    this._state = 'passive_draft';
    const draft = this._passiveSystem.generateDraft(this._classDef.id);
    this._draftOptions = draft;
  }

  _spawnInitialEnemies() {
    for (const room of this._rooms) {
      if (room.type === 'lesser_boss' || room.type === 'final_boss' || room.type === 'spawn') continue;

      for (let i = 0; i < room.mobSpawnPoints.length; i++) {
        const pt = room.mobSpawnPoints[i];
        const isElite = i === room.mobSpawnPoints.length - 1 && room.mobSpawnPoints.length >= 3;

        if (isElite) {
          const enemy = new Enemy(pt.x, pt.y, { ...ELITE_TEMPLATE });
          this._enemies.push(enemy);
        } else {
          const type = ENEMY_TYPES[Math.floor(Math.random() * ENEMY_TYPES.length)];
          const enemy = new Enemy(pt.x, pt.y, { ...type });
          this._enemies.push(enemy);
        }
      }
    }
  }

  _registerEvents() {
    const on = (evt, fn) => {
      EventBus.on(evt, fn);
      this._boundListeners.push([evt, fn]);
    };

    on('enemy:died', ({ enemy, x, y }) => {
      if (enemy.isBoss) return; // handled by boss:died

      this._killTracker.current++;
      this._player.onKill();

      // Check lesser boss threshold
      const killPct = this._killTracker.current / this._killTracker.total;
      if (killPct >= 0.5 && !this._lesserBossSpawned) {
        this._spawnLesserBoss();
      }

      // Drops
      const drops = rollEnemyDrops(enemy, 1, 1.0);
      this._handleDrops(drops, x, y);
    });

    on('boss:died', ({ boss, isLesserGuardian, isFinalGuardian, x, y }) => {
      this._hitStopTimer = this._hitStopDuration;
      this._activeBoss = null;
      this._bossBar.hide();

      if (isLesserGuardian) {
        this._lesserBossDead = true;
        this._sidebar.addEvent('☠ Lesser Guardian slain!', '#ff8833');
        this._hud.addNotification('LESSER GUARDIAN SLAIN', '#ff8833');

        const drops = rollEnemyDrops(boss, 1, 1.0);
        this._handleDrops(drops, x, y);

        // Show passive choice
        setTimeout(() => {
          this._state = 'passive_choice';
          this._passiveChoiceData = this._passiveSystem.getLesserGuardianChoiceOptions();
        }, 800);
      }

      if (isFinalGuardian) {
        const drops = rollEnemyDrops(boss, 1, 1.0);
        this._handleDrops(drops, x, y);

        this._sidebar.addEvent('🏆 FINAL GUARDIAN SLAIN!', '#ffdd44');
        this._winDelay = 2.0;
        this._state = 'won';
      }
    });

    on('boss:active', ({ boss }) => {
      this._bossBar.show(boss);
    });

    on('item:picked', ({ item }) => {
      this._collectedItems.push(item);
    });

    on('passive:fragment', ({ count, needed }) => {
      if (count === needed) {
        this._hud.addNotification('PASSIVE UPGRADE READY!', '#cc88ff');
      }
    });

    on('passive:upgradeAvailable', ({ passive, nextTier, upgrade }) => {
      // Auto-upgrade for now (could show choice UI)
      this._passiveSystem.applyUpgrade();
      this._hud.addNotification(`PASSIVE UPGRADED: ${upgrade?.desc?.slice(0, 40) || ''}`, '#cc88ff');
    });
  }

  _spawnLesserBoss() {
    this._lesserBossSpawned = true;
    const room = this._lesserBossRoom;
    if (!room) return;

    const bx = room.worldX + room.widthPx / 2;
    const by = room.worldY + room.heightPx / 2;
    const boss = new Boss(bx, by, { ...LESSER_BOSS_TEMPLATE });
    this._enemies.push(boss);
    this._activeBoss = boss;
    this._sidebar.addEvent('⚡ Lesser Guardian appears!', '#ff8833');
    this._hud.addNotification('LESSER GUARDIAN APPROACHES', '#ff8833');
  }

  _spawnFinalBoss() {
    this._finalBossSpawned = true;
    const room = this._finalBossRoom;
    if (!room) return;

    const bx = room.worldX + room.widthPx / 2;
    const by = room.worldY + room.heightPx / 2;
    const boss = new Boss(bx, by, { ...FINAL_BOSS_TEMPLATE });
    this._enemies.push(boss);
    this._activeBoss = boss;
    this._sidebar.addEvent('💀 FINAL GUARDIAN APPEARS!', '#ff3333');
    this._hud.addNotification('FINAL GUARDIAN APPROACHES', '#ff3333');
  }

  _handleDrops(drops, x, y) {
    for (const drop of drops) {
      if (drop.type === 'item') {
        const angle = Math.random() * Math.PI * 2;
        const r = 20 + Math.random() * 30;
        const pickup = new PickupItem(x + Math.cos(angle) * r, y + Math.sin(angle) * r, drop.item);
        this._pickups.push(pickup);
      } else if (drop.type === 'passive_fragment') {
        this._passiveSystem.addFragment();
      }
    }
  }

  update(dt) {
    if (this._state === 'passive_draft' || this._state === 'passive_choice') return;
    if (this._state === 'won') {
      this._winDelay -= dt;
      this._winAlpha += dt * 0.8;
      if (this._winDelay <= 0 && this._winAlpha >= 1.0) {
        this._gotoResults(true);
      }
      this._runTime += dt;
      this._hud.update(dt);
      this._sidebar.update(dt, this._player, this._killTracker, this._runTime);
      return;
    }

    // Hit stop
    if (this._hitStopTimer > 0) {
      this._hitStopTimer -= dt;
      return;
    }

    this._runTime += dt;

    // Check if player died
    if (this._player.dead && this._state === 'playing') {
      this._state = 'dead';
      setTimeout(() => this._gotoResults(false), 2000);
    }

    // Player update
    this._player.update(dt, this._rooms, this._enemies);

    // Skill input
    this._handleSkillInput(dt);

    // Camera
    this._camera.follow(this._player.x, this._player.y);
    this._camera.update(dt);

    // Enemies
    for (const enemy of this._enemies) {
      enemy.update(dt, this._player, this._rooms);
    }
    // Remove dead enemies (with a small delay so death effects show)
    // We keep them in array but skip update/draw when dead

    // Projectiles
    this._skillEngine.updateChannel(
      this._channelSkillIndex >= 0 && (
        this._channelSkillIndex === 0 ? InputManager.isMouseDown(0) :
        this._channelSkillIndex === 1 ? InputManager.isMouseDown(2) :
        InputManager.isDown(this._channelSkillIndex === 2 ? KEY.ONE : KEY.TWO)
      ),
      InputManager.mouse.x, InputManager.mouse.y, dt
    );
    this._skillEngine.updateDelayed(dt);
    this._skillEngine.updateEffects(dt);

    for (const proj of this._projectiles) {
      proj.update(dt, this._enemies);
    }
    this._projectiles = this._projectiles.filter(p => !p.dead);

    // Pickups
    for (const pickup of this._pickups) {
      pickup.update(dt, this._player);
    }
    this._pickups = this._pickups.filter(p => !p.dead);

    // Bleed DoT tick
    for (const enemy of this._enemies) {
      if (enemy.dead) continue;
      const bleed = enemy.getStatus('bleed');
      if (bleed) {
        enemy.applyDamage(bleed.value * dt);
      }
    }

    // Final boss spawn — all normal enemies dead + lesser boss dead
    const normalEnemiesAlive = this._enemies.filter(e => !e.dead && !e.isBoss).length;
    if (normalEnemiesAlive === 0 && this._lesserBossDead && !this._finalBossSpawned) {
      this._spawnFinalBoss();
    }

    // UI
    this._hud.update(dt);
    this._bossBar.update(dt);
    this._sidebar.update(dt, this._player, this._killTracker, this._runTime);
  }

  _handleSkillInput(dt) {
    const mouse = InputManager.mouse;
    const slots = [
      { down: InputManager.isMouseJustPressed(0), held: InputManager.isMouseDown(0), skill: this._player.skills[0], idx: 0 },
      { down: InputManager.isMouseJustPressed(2), held: InputManager.isMouseDown(2), skill: this._player.skills[1], idx: 1 },
      { down: InputManager.isJustPressed(KEY.ONE), held: InputManager.isDown(KEY.ONE), skill: this._player.skills[2], idx: 2 },
      { down: InputManager.isJustPressed(KEY.TWO), held: InputManager.isDown(KEY.TWO), skill: this._player.skills[3], idx: 3 },
    ];

    for (const slot of slots) {
      if (!slot.skill) continue;
      if (slot.skill.shape === 'CHANNEL') {
        if (slot.down) {
          this._skillEngine.cast(slot.skill, slot.idx, mouse.x, mouse.y);
          this._channelSkillIndex = slot.idx;
        }
        if (!slot.held && this._channelSkillIndex === slot.idx) {
          this._channelSkillIndex = -1;
          this._skillEngine.stopChannel();
        }
      } else {
        if (slot.down) {
          this._skillEngine.cast(slot.skill, slot.idx, mouse.x, mouse.y);
        }
      }
    }
  }

  draw(ctx) {
    const playW = CANVAS_WIDTH - SIDEBAR_WIDTH;

    // Clip to play area
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, playW, CANVAS_HEIGHT);
    ctx.clip();

    // Background
    ctx.fillStyle = '#0c0c18';
    ctx.fillRect(0, 0, playW, CANVAS_HEIGHT);

    // World (camera transform)
    ctx.save();
    this._camera.apply(ctx);

    // Rooms
    for (const room of this._rooms) {
      room.draw(ctx);
    }

    // Pickups
    for (const pickup of this._pickups) {
      pickup.draw(ctx, this._camera);
    }

    // Enemies (draw order: non-boss first, then boss)
    for (const enemy of this._enemies) {
      if (enemy.dead) continue;
      if (!enemy.isBoss) enemy.draw(ctx, this._camera);
    }
    for (const enemy of this._enemies) {
      if (enemy.dead) continue;
      if (enemy.isBoss) enemy.draw(ctx, this._camera);
    }

    // Player
    if (this._player && !this._player.dead) {
      this._player.draw(ctx, this._camera);
    }

    // Projectiles
    for (const proj of this._projectiles) {
      proj.draw(ctx, this._camera);
    }

    // Skill effects
    this._skillEngine.drawEffects(ctx, this._camera);

    ctx.restore(); // camera

    // HUD (screen space)
    this._hud.draw(ctx);
    this._bossBar.draw(ctx);

    // Win overlay
    if (this._state === 'won') {
      ctx.save();
      ctx.globalAlpha = Math.min(1, this._winAlpha);
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(0, 0, playW, CANVAS_HEIGHT);
      ctx.fillStyle = '#ffdd44';
      ctx.font = 'bold 56px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText('VICTORY!', playW / 2, CANVAS_HEIGHT / 2 - 20);
      ctx.fillStyle = '#aaaaaa';
      ctx.font = '18px Courier New';
      ctx.fillText('Final Guardian slain.', playW / 2, CANVAS_HEIGHT / 2 + 30);
      ctx.restore();
    }

    // Dead overlay
    if (this._state === 'dead') {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, playW, CANVAS_HEIGHT);
      ctx.fillStyle = '#cc4444';
      ctx.font = 'bold 52px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText('FALLEN', playW / 2, CANVAS_HEIGHT / 2);
      ctx.restore();
    }

    ctx.restore(); // clip

    // Sidebar
    this._sidebar.draw(ctx, this._player, this._activeBoss);

    // Passive draft overlay
    if (this._state === 'passive_draft') {
      this._drawPassiveDraft(ctx);
    }

    // Passive choice overlay (after Lesser Guardian)
    if (this._state === 'passive_choice') {
      this._drawPassiveChoice(ctx);
    }
  }

  _drawPassiveDraft(ctx) {
    ctx.fillStyle = 'rgba(5,5,20,0.92)';
    ctx.fillRect(0, 0, CANVAS_WIDTH - SIDEBAR_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = '#cc88ff';
    ctx.font = 'bold 26px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('CHOOSE YOUR PASSIVE', (CANVAS_WIDTH - SIDEBAR_WIDTH) / 2, 100);

    ctx.fillStyle = '#556688';
    ctx.font = '13px Courier New';
    ctx.fillText('This defines your run. Choose wisely.', (CANVAS_WIDTH - SIDEBAR_WIDTH) / 2, 126);

    const options = this._draftOptions;
    const cardW = 260, cardH = 180;
    const gap = 30;
    const totalW = options.length * cardW + (options.length - 1) * gap;
    const startX = ((CANVAS_WIDTH - SIDEBAR_WIDTH) - totalW) / 2;
    const cardY = 180;

    this._choiceButtons = [];

    for (let i = 0; i < options.length; i++) {
      const passive = options[i];
      const cx = startX + i * (cardW + gap);
      const isHovered = this._hoverRect(cx, cardY, cardW, cardH);

      ctx.fillStyle = isHovered ? 'rgba(80,40,160,0.6)' : 'rgba(20,20,50,0.8)';
      ctx.fillRect(cx, cardY, cardW, cardH);
      ctx.strokeStyle = isHovered ? '#cc88ff' : '#446688';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx, cardY, cardW, cardH);

      ctx.fillStyle = '#cc88ff';
      ctx.font = 'bold 16px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText(passive.name, cx + cardW / 2, cardY + 30);

      ctx.fillStyle = '#aaaacc';
      ctx.font = '11px Courier New';
      const lines = this._wrapText(passive.desc, cardW - 20);
      for (let l = 0; l < lines.length; l++) {
        ctx.fillText(lines[l], cx + cardW / 2, cardY + 60 + l * 16);
      }

      // Upgrades preview
      ctx.fillStyle = '#556677';
      ctx.font = '10px Courier New';
      ctx.fillText('Tier 1: ' + (passive.upgrades[0]?.desc?.slice(0, 36) || ''), cx + cardW / 2, cardY + cardH - 30);

      this._choiceButtons.push({
        x: cx, y: cardY, w: cardW, h: cardH,
        onClick: () => {
          this._passiveSystem.selectPassive(passive.id);
          this._state = 'playing';
          this._hud.addNotification(`Passive: ${passive.name}`, '#cc88ff');
        },
      });
    }
  }

  _drawPassiveChoice(ctx) {
    const choice = this._passiveChoiceData;
    if (!choice) return;

    ctx.fillStyle = 'rgba(5,5,20,0.94)';
    ctx.fillRect(0, 0, CANVAS_WIDTH - SIDEBAR_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = '#ff8833';
    ctx.font = 'bold 22px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('LESSER GUARDIAN SLAIN — CHOOSE YOUR PATH', (CANVAS_WIDTH - SIDEBAR_WIDTH) / 2, 80);

    this._choiceButtons = [];

    const halfW = (CANVAS_WIDTH - SIDEBAR_WIDTH) / 2;

    // Path A
    const aX = halfW - 320, aY = 120, aW = 280, aH = 220;
    const aHov = this._hoverRect(aX, aY, aW, aH);
    ctx.fillStyle = choice.pathA.available ? (aHov ? 'rgba(60,120,60,0.6)' : 'rgba(20,60,20,0.6)') : 'rgba(30,30,30,0.5)';
    ctx.fillRect(aX, aY, aW, aH);
    ctx.strokeStyle = choice.pathA.available ? '#44ff44' : '#334433';
    ctx.lineWidth = 2;
    ctx.strokeRect(aX, aY, aW, aH);

    ctx.fillStyle = '#44ff88';
    ctx.font = 'bold 16px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('PATH A', aX + aW / 2, aY + 28);

    ctx.fillStyle = '#aaccaa';
    ctx.font = '12px Courier New';
    ctx.fillText('Upgrade current passive', aX + aW / 2, aY + 50);

    ctx.fillStyle = '#88ccaa';
    ctx.font = '11px Courier New';
    const descA = choice.pathA.desc || 'Max tier reached.';
    const linesA = this._wrapText(descA, aW - 20);
    for (let l = 0; l < linesA.length; l++) {
      ctx.fillText(linesA[l], aX + aW / 2, aY + 80 + l * 16);
    }

    ctx.fillStyle = '#44bb44';
    ctx.font = 'bold 13px Courier New';
    ctx.fillText('▶ COMMIT', aX + aW / 2, aY + aH - 18);

    if (choice.pathA.available) {
      this._choiceButtons.push({
        x: aX, y: aY, w: aW, h: aH,
        onClick: () => {
          this._passiveSystem.choosePathA();
          this._state = 'playing';
          this._hud.addNotification('PATH A — Passive upgraded!', '#44ff88');
          // Spawn final boss check
          this._checkFinalBossSpawn();
        },
      });
    }

    // Path B — show swap options
    if (!this._pathBSelected) {
      const bX = halfW + 40, bY = 120, bW = 280, bH = 220;
      const bHov = this._hoverRect(bX, bY, bW, bH);
      ctx.fillStyle = bHov ? 'rgba(120,60,20,0.6)' : 'rgba(60,20,20,0.6)';
      ctx.fillRect(bX, bY, bW, bH);
      ctx.strokeStyle = '#cc6622';
      ctx.lineWidth = 2;
      ctx.strokeRect(bX, bY, bW, bH);

      ctx.fillStyle = '#ff8833';
      ctx.font = 'bold 16px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText('PATH B', bX + bW / 2, bY + 28);

      ctx.fillStyle = '#ccaa88';
      ctx.font = '12px Courier New';
      ctx.fillText('Swap passive (starts weak)', bX + bW / 2, bY + 50);

      ctx.fillStyle = '#aa8866';
      ctx.font = '11px Courier New';
      ctx.fillText('Pick any passive. Upgrade drops', bX + bW / 2, bY + 74);
      ctx.fillText('available in second half to catch up.', bX + bW / 2, bY + 90);

      ctx.fillStyle = '#cc7722';
      ctx.font = 'bold 13px Courier New';
      ctx.fillText('▶ SEE OPTIONS', bX + bW / 2, bY + bH - 18);

      this._choiceButtons.push({
        x: bX, y: bY, w: bW, h: bH,
        onClick: () => { this._pathBSelected = true; },
      });
    } else {
      // Show all passives to pick from
      const options = this._passiveChoiceData.pathB.options;
      const cols = 3;
      const cw = 180, ch = 100;
      const gap = 10;
      const totalW2 = cols * cw + (cols - 1) * gap;
      const bStartX = halfW - totalW2 / 2 + 40;
      const bStartY = 140;

      ctx.fillStyle = '#cc8844';
      ctx.font = 'bold 13px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText('Pick any passive (weak start):', (CANVAS_WIDTH - SIDEBAR_WIDTH) / 2, 130);

      for (let i = 0; i < Math.min(options.length, 6); i++) {
        const p = options[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        const ox = bStartX + col * (cw + gap);
        const oy = bStartY + row * (ch + gap);
        const hov = this._hoverRect(ox, oy, cw, ch);

        ctx.fillStyle = hov ? 'rgba(120,60,20,0.6)' : 'rgba(40,20,10,0.7)';
        ctx.fillRect(ox, oy, cw, ch);
        ctx.strokeStyle = '#cc6622';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(ox, oy, cw, ch);

        ctx.fillStyle = '#ff9944';
        ctx.font = 'bold 12px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText(p.name, ox + cw / 2, oy + 22);

        ctx.fillStyle = '#888877';
        ctx.font = '9px Courier New';
        const pdesc = p.desc.length > 50 ? p.desc.slice(0, 50) + '...' : p.desc;
        ctx.fillText(pdesc, ox + cw / 2, oy + 42);
        ctx.fillText('(Starts weak)', ox + cw / 2, oy + 58);

        this._choiceButtons.push({
          x: ox, y: oy, w: cw, h: ch,
          onClick: () => {
            this._passiveSystem.choosePathB(p.id);
            this._state = 'playing';
            this._pathBSelected = false;
            this._hud.addNotification(`PATH B — ${p.name} (weak start)`, '#ff8833');
            this._checkFinalBossSpawn();
          },
        });
      }
    }
  }

  _checkFinalBossSpawn() {
    const normalAlive = this._enemies.filter(e => !e.dead && !e.isBoss).length;
    if (normalAlive === 0 && !this._finalBossSpawned) {
      this._spawnFinalBoss();
    }
  }

  _gotoResults(won) {
    const ResultsSceneClass = window.__ResultsScene || ResultsScene;
    this._sm.replace(new ResultsSceneClass(this._sm, {
      time: this._runTime,
      kills: this._killTracker.current,
      totalMobs: this._killTracker.total,
      items: this._collectedItems,
      won,
      playerClass: this._classDef,
    }));
  }

  // Returns true if last known mouse position (screen space) is in rect
  // We pass click events in from handleClick, so this is used for hover only
  _hoverRect(x, y, w, h) {
    return false; // hover is tricky without tracking screen mouse; use handleClick
  }

  handleClick(mx, my) {
    for (const btn of this._choiceButtons) {
      if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
        btn.onClick();
        break;
      }
    }
  }

  _wrapText(text, maxWidth) {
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
