// The Last Light — bootstrap: canvas, game loop, staging hook for the
// screenshots (?shot=cover|workshop|lamp|end&seed=7), and the sounds that
// answer what the player just did. The game itself lives in world.js; the
// painting in render.js; this file only wires them together.

import { VIEW } from './config.js';
import { World } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { sfx, startWaves } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

canvas.width = VIEW.width;
canvas.height = VIEW.height;

/** Keep the 16:9 canvas fitted inside the window, letterboxed. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - VIEW.width * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - VIEW.height * scale) / 2)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shot = params.get('shot') || window.__shot || null;
if (params.get('seed')) window.__seed = seed;

const world = new World(seed);
if (shot) {
  try {
    stageShot(shot, world);
  } catch (err) {
    window.__stageError = String(err && err.message ? err.message : err);
  }
}

window.__errors = [];
window.addEventListener('error', (event) => {
  window.__errors.push(String(event.message || event.error));
});

// ---- sounds that answer the player's last action ----

let wavesOn = false;
let prev = snapshot();
function snapshot() {
  return {
    screen: world.screen,
    scene: world.scene,
    inv: world.inventory.length,
    door: world.flags.doorUnlocked,
    filled: world.flags.lampFilled,
    crank: world.flags.crankFixed,
    lit: world.flags.lampLit,
  };
}

function onAction(kind) {
  if (!wavesOn) {
    wavesOn = true;
    startWaves();
  }
  if (kind === 'dialogue') {
    sfx.click();
    prev = snapshot();
    return;
  }
  const now = snapshot();
  if (now.lit && !prev.lit) {
    sfx.ignite();
    sfx.fanfare();
  } else if (now.crank && !prev.crank) {
    sfx.crank();
  } else if (now.filled && !prev.filled) {
    sfx.pickup();
  } else if (now.door && !prev.door) {
    sfx.door();
  } else if (now.scene !== prev.scene) {
    sfx.door();
  } else if (now.inv > prev.inv) {
    sfx.pickup();
  } else if (kind === 'click') {
    sfx.click();
  }
  prev = now;
}

const mouse = attachInput(canvas, world, onAction);

// Keyboard: Escape puts the object away, Space advances the talk.
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    world.selected = null;
  } else if ((event.key === ' ' || event.key === 'Enter') && world.dialogue) {
    event.preventDefault();
    world.advanceDialogue();
  }
});

// ---- the loop ----

let last = performance.now();
let stride = 0;
let firstFrame = true;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  world.step(dt);
  // Footsteps, one per stride while he walks.
  if (world.keeper.walking) {
    stride += dt;
    if (stride > 0.38) {
      stride = 0;
      sfx.step();
    }
  } else {
    stride = 0;
  }
  // The hover follows the mouse even as the world changes under it, and
  // stays on while a dialogue is open: the ring is what says the thing
  // under the cursor can be used, and a talk should not hide that.
  if (mouse.inside && world.screen === 'play') {
    world.hover = world.hotspotAt(mouse.x, mouse.y);
  } else {
    world.hover = null;
  }
  render(ctx, world, mouse.inside ? mouse : null);
  if (firstFrame) {
    firstFrame = false;
    window.__ready = true;
    status.textContent = `The Last Light — ${world.sceneName}. ${world.objective()}`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__game = { world, version: '1.0.0' };
