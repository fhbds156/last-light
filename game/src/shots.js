// The screenshot scenes behind ?shot=cover|workshop|lamp|end. Each one plays
// the real rules forward from a fresh world, steered by scripted clicks on
// the real hotspots — walk to Tomas, take the key, fill the lamp — so every
// frame is what a short game really looks like, and the same seed always
// gives the same frame. No pixel is ever placed by hand.

import { STRIP } from './config.js';
import { EVENT_END } from './world.js';

const STEP = 1 / 60;

/** Step the world until it is idle or a dialogue opens. */
function waitSettled(world, maxSeconds) {
  const steps = Math.ceil(maxSeconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    world.step(STEP);
    if (world.idle() || world.dialogue) return;
  }
}

/** Advance every open dialogue line until it closes. */
function closeDialogue(world) {
  let guard = 0;
  while (world.dialogue && guard < 20) {
    guard += 1;
    world.advanceDialogue();
  }
  waitSettled(world, 5);
}

/** Click a hotspot by id and wait for its action to finish. */
function clickHotspot(world, id) {
  const hotspot = world.hotspots().find((h) => h.id === id);
  if (!hotspot) throw new Error(`no hotspot ${id} in scene ${world.scene}`);
  world.clickAt(hotspot.x, hotspot.y);
  waitSettled(world, 40);
  closeDialogue(world);
}

/** Click an inventory slot to select that item. */
function selectItem(world, id) {
  const index = world.inventory.indexOf(id);
  if (index < 0) throw new Error(`no item ${id} in the pack`);
  world.clickAt(484 + index * 80 + 36, STRIP.y + 38);
}

/** The full chain to the lamp room, lamp filled and crank fixed. */
function reachLampReady(world) {
  clickHotspot(world, 'tomas');
  clickHotspot(world, 'keyHook');
  clickHotspot(world, 'door');
  clickHotspot(world, 'oilCan');
  clickHotspot(world, 'wrench');
  clickHotspot(world, 'drawer');
  selectItem(world, 'key');
  clickHotspot(world, 'stairs');
  clickHotspot(world, 'stairs');
  selectItem(world, 'oil');
  clickHotspot(world, 'lamp');
  selectItem(world, 'wrench');
  clickHotspot(world, 'crank');
}

/** Step the world forward to `target` seconds of clock time (no dialogue open). */
function fastForward(world, target) {
  let guard = 0;
  while (world.time < target && guard < 60 * 400) {
    guard += 1;
    world.step(STEP);
  }
}

/**
 * Set `world` to the named scene and return the screen to draw.
 * cover: the cliff at the last minute — the steamer on the rocks, the clock
 * red, key and oil in the pack; the capture puts the mouse on the steamer,
 * so the frame shows the hotspot ring and its label.
 * workshop: the bench and shelves, logbook open on the order, pack full.
 * lamp: the flare itself — the match struck, the lens blazing, the beam
 * turning, sparks rising, the keeper's own words still on screen.
 * end: the light is lit and the beam has turned onto the steamer.
 */
export function stageShot(name, world) {
  world.reset();
  world.startGame();
  if (name === 'workshop') {
    clickHotspot(world, 'tomas');
    clickHotspot(world, 'keyHook');
    clickHotspot(world, 'door');
    clickHotspot(world, 'oilCan');
    clickHotspot(world, 'wrench');
    clickHotspot(world, 'drawer');
    // Leave the logbook open on its second line: the order itself.
    const logbook = world.hotspots().find((h) => h.id === 'logbook');
    world.clickAt(logbook.x, logbook.y);
    waitSettled(world, 40);
    world.advanceDialogue();
    return { screen: 'play' };
  }
  if (name === 'lamp') {
    reachLampReady(world);
    // Strike the match on the lamp, then let the flare run half a second:
    // lens blazing, beam turning, sparks rising, words still on screen.
    selectItem(world, 'matches');
    const lamp = world.hotspots().find((h) => h.id === 'lamp');
    world.clickAt(lamp.x, lamp.y);
    waitSettled(world, 40);
    for (let i = 0; i < 30; i += 1) world.step(STEP);
    return { screen: 'play' };
  }
  if (name === 'end') {
    reachLampReady(world);
    selectItem(world, 'matches');
    clickHotspot(world, 'lamp');
    // Let the flare run and the ending screen arrive.
    for (let i = 0; i < 60 * 12; i += 1) {
      if (world.step(STEP) & EVENT_END) break;
    }
    // Then let the beam turn until it lands on the steamer.
    for (let i = 0; i < 306; i += 1) world.step(STEP);
    return { screen: world.screen === 'end' ? 'end' : 'play' };
  }
  // cover: key and oil in the pack, back on the cliff, the clock nearly out —
  // and Tomas talked to again, so his urgent line is open on screen: the
  // steamer on the rocks, the red clock, the dialogue, and (the capture
  // puts the mouse on the steamer) the hotspot ring, all in one frame.
  // The dialogue box stops at x 1000, so the moon and the lamp-room glass
  // stay visible behind it. No closeDialogue: line 1 stays open.
  clickHotspot(world, 'tomas');
  clickHotspot(world, 'keyHook');
  clickHotspot(world, 'door');
  clickHotspot(world, 'oilCan');
  clickHotspot(world, 'exitDoor');
  fastForward(world, 310);
  const tomas = world.hotspots().find((h) => h.id === 'tomas');
  world.clickAt(tomas.x, tomas.y);
  waitSettled(world, 40);
  return { screen: 'play' };
}
