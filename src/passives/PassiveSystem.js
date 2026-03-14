import { PASSIVES, ALL_PASSIVE_IDS } from './PassiveData.js';
import EventBus from '../core/EventBus.js';

export default class PassiveSystem {
  constructor(player) {
    this.player = player;
    this.currentPassive = null;
    this.upgradeLevel = 0;        // 0 = base, 1-3 = upgrade tiers
    this.fragmentsCollected = 0;
    this.FRAGMENTS_PER_UPGRADE = 3;

    // Path A/B state
    this.lesserGuardianKilled = false;

    // Draft state
    this._draftPool = [];
    this._draftResolved = false;
  }

  /** Generate a draft of 3 passives for the class. Returns array of passive data. */
  generateDraft(classId, keepsakeId = null) {
    const classPassives = ALL_PASSIVE_IDS.filter(id => PASSIVES[id].class === classId);

    // Shuffle
    const shuffled = [...classPassives].sort(() => Math.random() - 0.5);

    // Ensure keepsake is in pool
    if (keepsakeId && PASSIVES[keepsakeId]) {
      const idx = shuffled.indexOf(keepsakeId);
      if (idx === -1) {
        shuffled.unshift(keepsakeId);
      } else {
        // Move to front
        shuffled.splice(idx, 1);
        shuffled.unshift(keepsakeId);
      }
    }

    this._draftPool = shuffled.slice(0, 3).map(id => PASSIVES[id]);
    return this._draftPool;
  }

  /** Player selects one from the draft. */
  selectPassive(passiveId) {
    this.currentPassive = PASSIVES[passiveId];
    this.upgradeLevel = 0;
    this.player.passive = this.currentPassive;
    this._draftResolved = true;
    EventBus.emit('passive:selected', { passive: this.currentPassive });
  }

  /** Called when a passive upgrade fragment is collected. */
  addFragment() {
    this.fragmentsCollected++;
    EventBus.emit('passive:fragment', { count: this.fragmentsCollected, needed: this.FRAGMENTS_PER_UPGRADE });
    if (this.fragmentsCollected >= this.FRAGMENTS_PER_UPGRADE) {
      this.fragmentsCollected = 0;
      this._offerUpgrade();
    }
  }

  _offerUpgrade() {
    if (this.upgradeLevel >= 3) return;
    EventBus.emit('passive:upgradeAvailable', {
      passive: this.currentPassive,
      nextTier: this.upgradeLevel + 1,
      upgrade: this.currentPassive.upgrades[this.upgradeLevel],
    });
  }

  /** Accept the pending upgrade. */
  applyUpgrade() {
    if (this.upgradeLevel < 3) {
      this.upgradeLevel++;
      EventBus.emit('passive:upgraded', { passive: this.currentPassive, tier: this.upgradeLevel });
    }
  }

  /**
   * Called on Lesser Guardian kill.
   * Returns { pathA, pathB } options for the UI to present.
   */
  getLesserGuardianChoiceOptions() {
    this.lesserGuardianKilled = true;

    const pathA = {
      label: 'Path A: Upgrade current passive',
      desc: this.upgradeLevel < 3
        ? this.currentPassive.upgrades[this.upgradeLevel]?.desc
        : 'Already at max tier.',
      available: this.upgradeLevel < 3,
    };

    const allPassives = ALL_PASSIVE_IDS.map(id => PASSIVES[id]);
    const pathB = {
      label: 'Path B: Swap passive (starts weak)',
      desc: 'Pick any passive in the game. Starts at base stats — but upgrade drops appear in second half.',
      options: allPassives.filter(p => p.id !== this.currentPassive?.id),
    };

    return { pathA, pathB };
  }

  /** Player chose Path A: upgrade current passive. */
  choosePathA() {
    if (this.upgradeLevel < 3) {
      this.upgradeLevel++;
      EventBus.emit('passive:upgraded', { passive: this.currentPassive, tier: this.upgradeLevel });
    }
  }

  /** Player chose Path B: swap to a different passive (weak start). */
  choosePathB(newPassiveId) {
    this.currentPassive = PASSIVES[newPassiveId];
    this.upgradeLevel = 0;
    this.player.passive = this.currentPassive;
    EventBus.emit('passive:swapped', { passive: this.currentPassive });
  }

  get passiveName() {
    return this.currentPassive?.name || 'None';
  }

  get passiveDesc() {
    if (!this.currentPassive) return '';
    if (this.upgradeLevel > 0 && this.currentPassive.upgrades[this.upgradeLevel - 1]) {
      return this.currentPassive.upgrades[this.upgradeLevel - 1].desc;
    }
    return this.currentPassive.desc;
  }
}
