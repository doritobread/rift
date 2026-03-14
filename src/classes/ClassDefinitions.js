import { ManaPlugin } from './ResourceSystem.js';
import { CLASS_SKILL_POOLS } from '../skills/SkillData.js';

export const CLASSES = {
  mage: {
    id: 'mage',
    name: 'Mage',
    color: '#6699ff',
    fantasy: 'Glass cannon who controls the battlefield from a distance.',
    dashBehavior: 'TELEPORT',
    dashManaCost: 20,
    skillPool: CLASS_SKILL_POOLS.mage,
    passivePool: ['arcane_surge', 'frost_armor', 'mana_void'],
    createResource: () => new ManaPlugin({ max: 100, regenPerSec: 8 }),
    baseHp: 80,
  },

  barbarian: {
    id: 'barbarian',
    name: 'Barbarian',
    color: '#ff6644',
    fantasy: 'Unstoppable melee juggernaut who gets stronger the deeper into a pack they go.',
    dashBehavior: 'DASH',
    dashManaCost: 0,
    skillPool: CLASS_SKILL_POOLS.barbarian,
    passivePool: ['blood_rage', 'iron_skin', 'battle_momentum'],
    createResource: () => new ManaPlugin({ max: 80, regenPerSec: 5 }),
    baseHp: 130,
  },
};
