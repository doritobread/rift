/**
 * Simple scene stack.
 * push() / pop() / replace() scenes.
 */
export default class SceneManager {
  constructor() {
    this._stack = [];
  }

  get current() {
    return this._stack[this._stack.length - 1] || null;
  }

  push(scene) {
    if (this.current?.onPause) this.current.onPause();
    this._stack.push(scene);
    if (scene.onEnter) scene.onEnter();
  }

  pop() {
    const old = this._stack.pop();
    if (old?.onExit) old.onExit();
    if (this.current?.onResume) this.current.onResume();
  }

  replace(scene) {
    const old = this._stack.pop();
    if (old?.onExit) old.onExit();
    this._stack.push(scene);
    if (scene.onEnter) scene.onEnter();
  }

  update(dt) {
    if (this.current) this.current.update(dt);
  }

  draw(ctx, alpha) {
    if (this.current) this.current.draw(ctx, alpha);
  }
}
