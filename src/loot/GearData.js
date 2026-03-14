import { RARITY } from '../constants.js';

/**
 * Item slot definitions and affix pools.
 */
export const SLOTS = ['helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'weapon', 'offhand'];

export const AFFIXES = {
  // Stat affixes (all items can roll these by rarity tier)
  flat_hp:       { id: 'flat_hp',       name: '+{v} Max HP',         range: [10, 50],  tag: 'defense' },
  flat_mana:     { id: 'flat_mana',     name: '+{v} Max Mana',        range: [8, 35],   tag: 'resource' },
  damage_pct:    { id: 'damage_pct',    name: '+{v}% Damage',         range: [5, 25],   tag: 'offense' },
  cdr:           { id: 'cdr',           name: '+{v}% Cooldown Reduction', range: [3, 15], tag: 'offense' },
  move_speed:    { id: 'move_speed',    name: '+{v}% Move Speed',     range: [3, 12],   tag: 'utility' },
  mana_regen:    { id: 'mana_regen',    name: '+{v} Mana Regen/sec',  range: [1, 6],    tag: 'resource' },
  skill_damage:  { id: 'skill_damage',  name: '+{v}% Skill Damage',   range: [6, 20],   tag: 'offense' },
  gold_find:     { id: 'gold_find',     name: '+{v}% Gold Find',      range: [10, 40],  tag: 'utility' },
  mat_find:      { id: 'mat_find',      name: '+{v}% Material Find',  range: [5, 20],   tag: 'utility' },
};

// Affix count by rarity
export const RARITY_AFFIX_COUNT = {
  [RARITY.GREY]:      0,
  [RARITY.BLUE]:      1,
  [RARITY.YELLOW]:    3,
  [RARITY.LEGENDARY]: 4,
  [RARITY.SET]:       5,
};

// Base stat ranges by slot
export const SLOT_BASE_STAT = {
  helm:    { stat: 'flat_hp',    range: [15, 40] },
  chest:   { stat: 'flat_hp',    range: [25, 60] },
  gloves:  { stat: 'damage_pct', range: [3, 12] },
  boots:   { stat: 'move_speed', range: [2, 8] },
  amulet:  { stat: 'skill_damage', range: [4, 15] },
  ring:    { stat: 'cdr',        range: [2, 8] },
  weapon:  { stat: 'damage_pct', range: [8, 25] },
  offhand: { stat: 'flat_mana',  range: [10, 30] },
};

// Legendary unique effects (one per legendary)
export const LEGENDARY_EFFECTS = [
  { id: 'shatter_on_kill', name: 'Shatterstrike', desc: 'Kills explode, dealing 25% of the enemy\'s max HP to nearby foes.' },
  { id: 'mana_shield',     name: 'Arcane Veil',   desc: 'When you drop below 30% HP, absorb the next hit entirely. 20s cooldown.' },
  { id: 'echo_cast',       name: 'Echo Cast',      desc: '10% chance any skill fires twice.' },
  { id: 'momentum',        name: 'Momentum',       desc: 'Moving for 1 second straight grants +20% damage for 3 seconds.' },
];
