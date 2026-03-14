/**
 * All passive definitions and upgrade tiers as plain data.
 * Upgrade tiers add new behaviors, not just stat bumps.
 */
export const PASSIVES = {
  // ─── MAGE ───────────────────────────────────────────────────
  arcane_surge: {
    id: 'arcane_surge',
    name: 'Arcane Surge',
    class: 'mage',
    desc: 'Every 5th cast deals 50% bonus damage.',
    upgrades: [
      { tier: 1, desc: 'Every 5th cast also releases a small arcane burst (30 dmg in 80px).' },
      { tier: 2, desc: 'Arcane burst radius increased to 140px.' },
      { tier: 3, desc: 'The triggering cast also refunds 10 mana.' },
    ],
  },

  frost_armor: {
    id: 'frost_armor',
    name: 'Frost Armor',
    class: 'mage',
    desc: 'Enemies that hit you are slowed for 2 seconds.',
    upgrades: [
      { tier: 1, desc: 'Slow increased to 3 seconds. Also grants 5% damage reduction while slowed enemies are nearby.' },
      { tier: 2, desc: 'Slowed enemies deal 15% less damage to you.' },
      { tier: 3, desc: 'Taking damage also deals 20 cold damage to all nearby enemies.' },
    ],
  },

  mana_void: {
    id: 'mana_void',
    name: 'Mana Void',
    class: 'mage',
    desc: 'Kills restore 5 mana.',
    upgrades: [
      { tier: 1, desc: 'Kills restore 8 mana. Elite kills restore 20 mana.' },
      { tier: 2, desc: 'Mana restoration also has a 25% chance to trigger Arcane Surge.' },
      { tier: 3, desc: 'When you overflow past max mana, excess converts to a temporary damage shield.' },
    ],
  },

  // ─── BARBARIAN ──────────────────────────────────────────────
  blood_rage: {
    id: 'blood_rage',
    name: 'Blood Rage',
    class: 'barbarian',
    desc: 'Kills grant +10% move speed for 3 seconds (stacks).',
    upgrades: [
      { tier: 1, desc: 'Your dash leaves a fire trail for 2 seconds during Blood Rage stacks.' },
      { tier: 2, desc: 'Fire trail duration increased to 4 seconds.' },
      { tier: 3, desc: 'Fire trail also slows enemies by 30%.' },
    ],
  },

  iron_skin: {
    id: 'iron_skin',
    name: 'Iron Skin',
    class: 'barbarian',
    desc: 'Taking damage grants 1 stack of 5% damage reduction (max 5 stacks).',
    upgrades: [
      { tier: 1, desc: 'At max stacks, also reflect 10% of damage taken back to attackers.' },
      { tier: 2, desc: 'Stacks decay one at a time every 4 seconds instead of all at once.' },
      { tier: 3, desc: 'At max stacks, gain a brief stun immunity and +20% damage for 2 seconds.' },
    ],
  },

  battle_momentum: {
    id: 'battle_momentum',
    name: 'Battle Momentum',
    class: 'barbarian',
    desc: 'Hitting 5 enemies in a row reduces all cooldowns by 1 second.',
    upgrades: [
      { tier: 1, desc: 'Reduction increased to 1.5 seconds. Also triggers a Ground Stomp for free on the 10th consecutive hit.' },
      { tier: 2, desc: 'Free Ground Stomp cooldown reduced to every 8 consecutive hits.' },
      { tier: 3, desc: 'Consecutive hit streak persists through room transitions.' },
    ],
  },
};

export const ALL_PASSIVE_IDS = Object.keys(PASSIVES);
