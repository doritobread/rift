export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const TILE_SIZE = 64; // pixels per world tile cell

// Room dimensions in tiles
export const ROOM_COLS = 8;
export const ROOM_ROWS = 10;

// Player
export const PLAYER_SPEED = 220; // px/sec
export const PLAYER_RADIUS = 14;
export const PLAYER_DASH_DISTANCE = 180;
export const PLAYER_DASH_COOLDOWN = 0.8; // seconds

// Camera
export const CAMERA_LERP = 0.12;

// Sidebar width
export const SIDEBAR_WIDTH = 220;

// Mob density
export const MIN_CLEAR_TIME = 5.5 * 60; // seconds (5:30)
export const MAX_CLEAR_TIME = 11 * 60;  // seconds (11:00)
export const TARGET_CLEAR_TIME = 8 * 60;

// Boss HP
export const LESSER_GUARDIAN_HP_RATIO = 0.6; // vs Final Guardian

// Loot multipliers by player count
export const LOOT_MULTIPLIERS = [1.0, 1.0, 1.25, 1.5, 2.0, 2.05, 2.1, 2.15, 2.2, 2.25, 2.3, 2.4, 2.5];

// Gear rarity
export const RARITY = {
  GREY: 'grey',
  BLUE: 'blue',
  YELLOW: 'yellow',
  LEGENDARY: 'legendary',
  SET: 'set',
};

export const RARITY_COLOR = {
  grey: '#9d9d9d',
  blue: '#4a90d9',
  yellow: '#f0d060',
  legendary: '#ff8c00',
  set: '#00ff80',
};

// Skill shapes
export const SKILL_SHAPE = {
  PROJECTILE: 'PROJECTILE',
  CONE: 'CONE',
  AOE_CIRCLE: 'AOE_CIRCLE',
  CHANNEL: 'CHANNEL',
  NOVA: 'NOVA',
  BUFF_SELF: 'BUFF_SELF',
};

// Z-layers (draw order)
export const Z = {
  FLOOR: 0,
  SHADOW: 1,
  PICKUP: 2,
  ENEMY: 3,
  PLAYER: 4,
  PROJECTILE: 5,
  EFFECT: 6,
  UI: 7,
};

// Input keys
export const KEY = {
  W: 'KeyW',
  A: 'KeyA',
  S: 'KeyS',
  D: 'KeyD',
  SPACE: 'Space',
  ONE: 'Digit1',
  TWO: 'Digit2',
  ESC: 'Escape',
};
