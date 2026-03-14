import { KEY } from '../constants.js';

class InputManager {
  constructor() {
    this._keys = {};
    this._keysJustPressed = {};
    this._mouseWorld = { x: 0, y: 0 };
    this._mouseButtons = {};
    this._mouseJustPressed = {};
    this._canvas = null;
    this._camera = null;
  }

  init(canvas) {
    this._canvas = canvas;

    window.addEventListener('keydown', e => {
      if (!this._keys[e.code]) {
        this._keysJustPressed[e.code] = true;
      }
      this._keys[e.code] = true;
    });

    window.addEventListener('keyup', e => {
      this._keys[e.code] = false;
    });

    canvas.addEventListener('mousemove', e => {
      this._updateMouseWorld(e);
    });

    canvas.addEventListener('mousedown', e => {
      if (!this._mouseButtons[e.button]) {
        this._mouseJustPressed[e.button] = true;
      }
      this._mouseButtons[e.button] = true;
    });

    canvas.addEventListener('mouseup', e => {
      this._mouseButtons[e.button] = false;
    });

    // Prevent right-click context menu on canvas
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  setCamera(camera) {
    this._camera = camera;
  }

  _updateMouseWorld(e) {
    const rect = this._canvas.getBoundingClientRect();
    const scaleX = this._canvas.width / rect.width;
    const scaleY = this._canvas.height / rect.height;
    const screenX = (e.clientX - rect.left) * scaleX;
    const screenY = (e.clientY - rect.top) * scaleY;

    if (this._camera) {
      const { CANVAS_WIDTH, CANVAS_HEIGHT } = { CANVAS_WIDTH: this._canvas.width, CANVAS_HEIGHT: this._canvas.height };
      this._mouseWorld.x = screenX - CANVAS_WIDTH / 2 + this._camera.x;
      this._mouseWorld.y = screenY - CANVAS_HEIGHT / 2 + this._camera.y;
    } else {
      this._mouseWorld.x = screenX;
      this._mouseWorld.y = screenY;
    }
  }

  isDown(code) {
    return !!this._keys[code];
  }

  isJustPressed(code) {
    return !!this._keysJustPressed[code];
  }

  isMouseDown(button = 0) {
    return !!this._mouseButtons[button];
  }

  isMouseJustPressed(button = 0) {
    return !!this._mouseJustPressed[button];
  }

  get mouse() {
    return this._mouseWorld;
  }

  // Call at end of each frame to clear just-pressed state
  flush() {
    this._keysJustPressed = {};
    this._mouseJustPressed = {};
  }
}

export default new InputManager();
