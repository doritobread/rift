/**
 * Simple pub/sub event bus for decoupled system communication.
 * Usage:
 *   EventBus.on('enemy:died', handler)
 *   EventBus.emit('enemy:died', { enemy, worldX, worldY })
 *   EventBus.off('enemy:died', handler)
 */
class EventBus {
  constructor() {
    this._listeners = {};
  }

  on(event, handler) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(handler);
  }

  off(event, handler) {
    if (!this._listeners[event]) return;
    this._listeners[event] = this._listeners[event].filter(h => h !== handler);
  }

  emit(event, payload) {
    if (!this._listeners[event]) return;
    for (const handler of this._listeners[event]) {
      handler(payload);
    }
  }

  clear() {
    this._listeners = {};
  }
}

export default new EventBus();
