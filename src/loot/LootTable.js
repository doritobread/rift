import { generateItem } from './GearGenerator.js';
import { RARITY } from '../constants.js';

/**
 * Drop rate config per enemy type.
 * Returns array of items to drop (may be empty).
 */

export function rollEnemyDrops(enemy, riftTier = 1, lootMultiplier = 1.0) {
  const drops = [];
  const isElite = enemy.isElite || false;
  const isBoss = enemy.isBoss || false;

  // Base drop chance
  let itemChance = 0.08 * lootMultiplier;
  if (isElite) itemChance = 0.60 * lootMultiplier;
  if (isBoss && enemy.isLesserGuardian) itemChance = 1.5 * lootMultiplier;  // guaranteed 1-2 items
  if (isBoss && enemy.isFinalGuardian) itemChance = 3.0 * lootMultiplier;   // guaranteed 3+ items

  // Fragment drop (elite only — for passive upgrade)
  if (isElite) {
    drops.push({ type: 'passive_fragment' });
  }

  // Item drops
  while (itemChance >= 1.0) {
    drops.push({ type: 'item', item: generateItem(riftTier) });
    itemChance -= 1.0;
  }
  if (Math.random() < itemChance) {
    // Force better rarity for elite/boss
    const forcedRarity = isBoss ? RARITY.YELLOW : (isElite ? RARITY.BLUE : null);
    drops.push({ type: 'item', item: generateItem(riftTier, null, forcedRarity) });
  }

  return drops;
}
