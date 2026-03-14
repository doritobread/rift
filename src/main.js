import { CANVAS_WIDTH, CANVAS_HEIGHT } from './constants.js';
import GameLoop from './core/GameLoop.js';
import InputManager from './core/InputManager.js';
import SceneManager from './scenes/SceneManager.js';
import MainMenuScene from './scenes/MainMenuScene.js';
import RunScene from './scenes/RunScene.js';
import ResultsScene from './scenes/ResultsScene.js';

// Expose scene classes globally so scenes can reference each other
// without circular imports
window.__RunScene = RunScene;
window.__MainMenuScene = MainMenuScene;
window.__ResultsScene = ResultsScene;

// Canvas setup
const canvas = document.getElementById('game-canvas');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
const ctx = canvas.getContext('2d');

// Input
InputManager.init(canvas);

// Scene manager
const sceneManager = new SceneManager();

// Click routing
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  const scene = sceneManager.current;
  if (scene && scene.handleClick) {
    scene.handleClick(mx, my);
  }
});

// Game loop
const loop = new GameLoop({
  update(dt) {
    sceneManager.update(dt);
    InputManager.flush();
  },
  draw(alpha) {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    sceneManager.draw(ctx, alpha);
  },
});

// Start at main menu
sceneManager.push(new MainMenuScene(sceneManager));
loop.start();
