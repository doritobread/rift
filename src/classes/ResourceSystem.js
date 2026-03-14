/**
 * Per-class resource plugin.
 * All plugins implement the same interface:
 *   current, max, canAfford(amount), spend(amount), restore(amount), regen(dt)
 *
 * Adding a new resource type (Fury, Spirit) = new class here.
 * Nothing else changes.
 */

export class ManaPlugin {
  constructor({ max = 100, regenPerSec = 8 } = {}) {
    this._max = max;
    this._current = max;
    this._regenPerSec = regenPerSec;
  }

  get current() { return this._current; }
  get max() { return this._max; }

  canAfford(amount) {
    return this._current >= amount;
  }

  spend(amount) {
    if (!this.canAfford(amount)) return false;
    this._current = Math.max(0, this._current - amount);
    return true;
  }

  restore(amount) {
    this._current = Math.min(this._max, this._current + amount);
  }

  regen(dt) {
    this._current = Math.min(this._max, this._current + this._regenPerSec * dt);
  }
}
