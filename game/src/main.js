// Gobble Escape — the main loop: screens, the clock, and the wiring between
// input, world, sound and render. Screens: title -> play <-> paused ->
// caught / escaped, with R or a click to run again.
import { CONFIG } from './config.js';
import { World } from './world.js';
import { Render } from './render.js';
import { Input } from './input.js';
import { Sound } from './audio.js';
import { shotFromUrl, poseForShot } from './shots.js';

const canvas = document.getElementById('game');
const render = new Render(canvas);
const input = new Input(canvas);
const sound = new Sound();
const BEST_KEY = 'gobble-escape-best';

let best = 0;
try { best = Number(localStorage.getItem(BEST_KEY) || '0') || 0; } catch { best = 0; }

const world = new World((Date.now() % 100000) | 0);
let screen = 'title';
let last = performance.now();
let shotMode = false;

// Screenshot mode: pose the game and freeze it — no input, no clock.
const shot = shotFromUrl(new URL(window.location.href));
if (shot) {
  shotMode = true;
  screen = poseForShot(world, shot.shot, shot.seed);
  document.title = `Gobble Escape — ${shot.shot}`;
  render.draw(world, screen, best);
  document.body.classList.add('shot');
} else {
  requestAnimationFrame(frame);
}

function saveBest() {
  const s = Math.floor(world.score);
  if (s > best) {
    best = s;
    try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* private mode */ }
  }
}

function startRun() {
  world.reset((Date.now() % 100000) | 0);
  input.clearQueues();
  sound.ensure();
  sound.gobble();
  screen = 'play';
  last = performance.now();
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (input.takeMute()) {
    const muted = sound.toggleMute();
    document.getElementById('mute').textContent = muted ? '🔇 Sound off (M)' : '🔊 Sound on (M)';
  }

  if (screen === 'title') {
    if (input.takeStart()) startRun();
    world.time += dt; // the farm idles behind the title
  } else if (screen === 'play') {
    if (input.takePause()) { screen = 'paused'; }
    else {
      world.update(dt, input, sound);
      if (world.caught) { screen = 'caught'; saveBest(); }
      else if (world.escaped) { screen = 'escaped'; saveBest(); }
    }
  } else if (screen === 'paused') {
    if (input.takePause()) { screen = 'play'; last = performance.now(); }
  } else if (screen === 'caught' || screen === 'escaped') {
    if (input.takeRestart() || input.takeStart()) startRun();
  }

  render.draw(world, screen, best);
}

// Clicking an end screen restarts too (the pointer handler queues start).
canvas.addEventListener('click', () => {
  if (!shotMode && (screen === 'caught' || screen === 'escaped' || screen === 'title')) {
    if (screen !== 'title') startRun();
  }
});

document.getElementById('mute').addEventListener('click', () => {
  const muted = sound.toggleMute();
  document.getElementById('mute').textContent = muted ? '🔇 Sound off (M)' : '🔊 Sound on (M)';
});

void CONFIG;
