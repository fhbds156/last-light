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

/**
 * Set `world` to the named scene and return the screen to draw.
 * cover: the cliff, keeper beside Tomas with the key and the oil can, Tomas
 * mid-speech. workshop: the bench and shelves, logbook open, pack full.
 * lamp: the lens, the lamp full, the crank free, one match left. end: the
 * light is lit and the steamer is turning away.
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
    // Leave the logbook open on its first line.
    const logbook = world.hotspots().find((h) => h.id === 'logbook');
    world.clickAt(logbook.x, logbook.y);
    waitSettled(world, 40);
    return { screen: 'play' };
  }
  if (name === 'lamp') {
    reachLampReady(world);
    // Leave the lamp's own words open: oil in, crank free, one match left.
    const lamp = world.hotspots().find((h) => h.id === 'lamp');
    world.clickAt(lamp.x, lamp.y);
    waitSettled(world, 40);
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
    return { screen: world.screen === 'end' ? 'end' : 'play' };
  }
  // cover: key and oil in the pack, back on the cliff, Tomas mid-speech.
  clickHotspot(world, 'tomas');
  clickHotspot(world, 'keyHook');
  clickHotspot(world, 'door');
  clickHotspot(world, 'oilCan');
  clickHotspot(world, 'exitDoor');
  const tomas = world.hotspots().find((h) => h.id === 'tomas');
  world.clickAt(tomas.x, tomas.y);
  waitSettled(world, 40);
  return { screen: 'play' };
}
