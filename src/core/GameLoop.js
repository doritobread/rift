/**
 * Fixed-timestep game loop.
 * update(dt) called with fixed step (1/60s).
 * draw(alpha) called every animation frame with interpolation alpha.
 */
export default class GameLoop {
  constructor({ update, draw }) {
    this._update = update;
    this._draw = draw;
    this._running = false;
    this._rafId = null;

    this._fixedStep = 1 / 60;
    this._maxDelta = 0.1; // cap at 100ms to avoid spiral of death
    this._accumulator = 0;
    this._lastTime = null;
  }

  start() {
    this._running = true;
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._tick.bind(this));
  }

  stop() {
    this._running = false;
    if (this._rafId) cancelAnimationFrame(this._rafId);
  }

  _tick(now) {
    if (!this._running) return;

    let delta = (now - this._lastTime) / 1000;
    this._lastTime = now;

    if (delta > this._maxDelta) delta = this._maxDelta;

    this._accumulator += delta;

    while (this._accumulator >= this._fixedStep) {
      this._update(this._fixedStep);
      this._accumulator -= this._fixedStep;
    }

    const alpha = this._accumulator / this._fixedStep;
    this._draw(alpha);

    this._rafId = requestAnimationFrame(this._tick.bind(this));
  }
}
