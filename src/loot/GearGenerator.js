import { RARITY } from '../constants.js';
import { SLOTS, AFFIXES, RARITY_AFFIX_COUNT, SLOT_BASE_STAT, LEGENDARY_EFFECTS } from './GearData.js';

let _gearId = 1;

function roll(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function rollRarity(weights) {
  const total = weights.reduce((s, w) => s + w.weight, 0);
  let r = Math.random() * total;
  for (const w of weights) {
    r -= w.weight;
    if (r <= 0) return w.rarity;
  }
  return weights[weights.length - 1].rarity;
}

// Rarity weights scale with rift tier
export function getRarityWeights(riftTier = 1) {
  const tier = Math.min(riftTier, 10);
  return [
    { rarity: RARITY.GREY,      weight: Math.max(0, 50 - tier * 5) },
    { rarity: RARITY.BLUE,      weight: 30 },
    { rarity: RARITY.YELLOW,    weight: 15 + tier * 1.5 },
    { rarity: RARITY.LEGENDARY, weight: tier * 0.8 },
    { rarity: RARITY.SET,       weight: tier * 0.1 },
  ];
}

export function generateItem(riftTier = 1, forcedSlot = null, forcedRarity = null) {
  const slot = forcedSlot || SLOTS[Math.floor(Math.random() * SLOTS.length)];
  const rarity = forcedRarity || rollRarity(getRarityWeights(riftTier));

  const baseStat = SLOT_BASE_STAT[slot];
  const baseValue = roll(...baseStat.range);

  const item = {
    id: _gearId++,
    slot,
    rarity,
    name: _generateName(slot, rarity),
    baseStatId: baseStat.stat,
    baseStatValue: baseValue,
    affixes: [],
    legendaryEffect: null,
  };

  // Roll affixes
  const affixCount = RARITY_AFFIX_COUNT[rarity] || 0;
  const affixPool = Object.values(AFFIXES).filter(a => a.id !== baseStat.stat);
  const shuffled = [...affixPool].sort(() => Math.random() - 0.5);

  for (let i = 0; i < Math.min(affixCount, shuffled.length); i++) {
    const affix = shuffled[i];
    item.affixes.push({
      id: affix.id,
      name: affix.name,
      value: roll(...affix.range),
    });
  }

  // Legendary unique effect
  if (rarity === RARITY.LEGENDARY || rarity === RARITY.SET) {
    item.legendaryEffect = LEGENDARY_EFFECTS[Math.floor(Math.random() * LEGENDARY_EFFECTS.length)];
  }

  return item;
}

function _generateName(slot, rarity) {
  const prefixes = {
    grey:      ['Worn', 'Tattered', 'Crude', 'Chipped'],
    blue:      ['Sturdy', 'Sharp', 'Gleaming', 'Reinforced'],
    yellow:    ['Savage', 'Ancient', 'Flawless', 'Wicked'],
    legendary: ['Soul', 'Doom', 'Eternal', 'Void'],
    set:       ['Set:', 'Rift:', 'Ascended:', 'Apex:'],
  };

  const slotNames = {
    helm: 'Helm', chest: 'Chestplate', gloves: 'Gauntlets',
    boots: 'Greaves', amulet: 'Amulet', ring: 'Ring',
    weapon: 'Weapon', offhand: 'Focus',
  };

  const prefix = (prefixes[rarity] || [''])[Math.floor(Math.random() * (prefixes[rarity]?.length || 1))];
  return `${prefix} ${slotNames[slot] || slot}`;
}
