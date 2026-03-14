/**
 * All skill definitions as plain data objects.
 * The SkillEngine reads shape and executes behavior.
 * No methods — pure data.
 */
export const SKILLS = {
  // ─── MAGE ───────────────────────────────────────────────────
  fireball: {
    id: 'fireball',
    name: 'Fireball',
    shape: 'PROJECTILE',
    element: 'fire',
    damage: 35,
    manaCost: 8,
    cooldown: 0.35,
    projectileSpeed: 420,
    projectileRadius: 7,
    impactRadius: 45,   // AoE explosion on hit
    range: 700,
    desc: 'Hurls a ball of fire that explodes on impact.',
  },

  frost_nova: {
    id: 'frost_nova',
    name: 'Frost Nova',
    shape: 'AOE_CIRCLE',
    element: 'cold',
    damage: 20,
    manaCost: 18,
    cooldown: 4.0,
    radius: 160,
    slowDuration: 2.5,
    slowAmount: 0.5,
    centeredOnPlayer: true,
    desc: 'Freezing burst centered on you. Slows all nearby enemies.',
  },

  chain_lightning: {
    id: 'chain_lightning',
    name: 'Chain Lightning',
    shape: 'PROJECTILE',
    element: 'lightning',
    damage: 28,
    manaCost: 15,
    cooldown: 0.8,
    projectileSpeed: 550,
    projectileRadius: 8,
    range: 600,
    bounces: 3,
    desc: 'Lightning bolt that bounces between nearby enemies.',
  },

  meteor: {
    id: 'meteor',
    name: 'Meteor',
    shape: 'AOE_CIRCLE',
    element: 'fire',
    damage: 120,
    manaCost: 30,
    cooldown: 6.0,
    radius: 90,
    delay: 1.2,         // seconds of telegraph before impact
    centeredOnPlayer: false,
    desc: 'Calls down a meteor at your cursor. Telegraphed landing zone.',
  },

  arcane_bolt: {
    id: 'arcane_bolt',
    name: 'Arcane Bolt',
    shape: 'PROJECTILE',
    element: 'arcane',
    damage: 90,
    manaCost: 35,
    cooldown: 4.0,
    projectileSpeed: 380,
    projectileRadius: 10,
    range: 900,
    desc: 'High single-target damage. Slow cooldown. Boss-killer.',
  },

  blizzard: {
    id: 'blizzard',
    name: 'Blizzard',
    shape: 'CHANNEL',
    element: 'cold',
    damagePerSecond: 60,
    manaCostPerSecond: 14,
    radius: 90,
    slowAmount: 0.4,
    slowDuration: 0.5,  // refreshed each tick
    range: 450,
    desc: 'Sustained blizzard at target location. Hold to channel.',
  },

  flame_wave: {
    id: 'flame_wave',
    name: 'Flame Wave',
    shape: 'CONE',
    element: 'fire',
    damage: 50,
    manaCost: 14,
    cooldown: 1.2,
    coneAngle: 55,      // degrees half-angle
    coneRange: 200,
    desc: 'Forward fire cone. Good for corridor clearing.',
  },

  static_field: {
    id: 'static_field',
    name: 'Static Field',
    shape: 'NOVA',
    element: 'lightning',
    hpPercentDamage: 0.15,  // 15% of current enemy HP
    manaCost: 25,
    cooldown: 6.0,
    radius: 200,
    desc: 'Reduces all nearby enemies\' current HP by 15%. Scales with their HP.',
  },

  // ─── BARBARIAN ──────────────────────────────────────────────
  cleave: {
    id: 'cleave',
    name: 'Cleave',
    shape: 'CONE',
    element: 'physical',
    damage: 40,
    manaCost: 6,
    cooldown: 0.4,
    coneAngle: 60,
    coneRange: 120,
    desc: 'Fast cone swing. Short cooldown. Main mob clear.',
  },

  whirlwind: {
    id: 'whirlwind',
    name: 'Whirlwind',
    shape: 'CHANNEL',
    element: 'physical',
    damagePerSecond: 80,
    manaCostPerSecond: 18,
    radius: 100,
    centeredOnPlayer: true,
    desc: 'Sustained AoE around you while held. Drains mana.',
  },

  ground_stomp: {
    id: 'ground_stomp',
    name: 'Ground Stomp',
    shape: 'AOE_CIRCLE',
    element: 'physical',
    damage: 30,
    manaCost: 20,
    cooldown: 5.0,
    radius: 130,
    centeredOnPlayer: true,
    knockback: 200,         // px/sec impulse
    stunDuration: 0.8,
    desc: 'Knockback + brief stun. Creates breathing room when surrounded.',
  },

  war_cry: {
    id: 'war_cry',
    name: 'War Cry',
    shape: 'BUFF_SELF',
    element: 'physical',
    manaCost: 20,
    cooldown: 8.0,
    buffDuration: 4.0,
    damageBonus: 0.3,       // +30% damage
    attackSpeedBonus: 0.25, // +25% attack speed
    desc: 'Boosts damage and attack speed for 4 seconds.',
  },

  rend: {
    id: 'rend',
    name: 'Rend',
    shape: 'CONE',
    element: 'physical',
    damage: 20,
    manaCost: 10,
    cooldown: 0.7,
    coneAngle: 55,
    coneRange: 110,
    bleedDps: 25,
    bleedDuration: 4.0,
    desc: 'Cone attack that applies a bleed DoT. Weak burst, strong sustained.',
  },

  frenzy: {
    id: 'frenzy',
    name: 'Frenzy',
    shape: 'BUFF_SELF',
    element: 'physical',
    manaCost: 15,
    cooldown: 10.0,
    buffDuration: 5.0,
    attackSpeedBonus: 0.6,  // +60% attack speed
    desc: 'Large attack speed boost for 5 seconds. Pairs with Cleave.',
  },

  seismic_slam: {
    id: 'seismic_slam',
    name: 'Seismic Slam',
    shape: 'CONE',
    element: 'physical',
    damage: 75,
    manaCost: 22,
    cooldown: 2.0,
    coneAngle: 70,
    coneRange: 150,
    desc: 'Wide, slow cone. Harder-hitting than Cleave.',
  },

  battle_shout: {
    id: 'battle_shout',
    name: 'Battle Shout',
    shape: 'BUFF_SELF',
    element: 'physical',
    manaCost: 25,
    cooldown: 12.0,
    shieldAmount: 30,   // absorb shield HP
    desc: 'Grants a temporary absorb shield. Only defensive active.',
  },
};

// Pool definitions per class
export const CLASS_SKILL_POOLS = {
  mage: ['fireball', 'frost_nova', 'chain_lightning', 'meteor', 'arcane_bolt', 'blizzard', 'flame_wave', 'static_field'],
  barbarian: ['cleave', 'whirlwind', 'ground_stomp', 'war_cry', 'rend', 'frenzy', 'seismic_slam', 'battle_shout'],
};
