// The Last Light — the world: scenes, hotspots, inventory, puzzles, the
// clock, and the keeper's walk. No DOM in here: the same object drives the
// browser game and the headless playthrough, and the screenshot stager.

import { FLOOR, ITEMS, SCENE_NAMES, SHIP_TIME, STRIP, VIEW, WALK_RANGE, WALK_SPEED } from './config.js';
import { LOGBOOK_LINES, NARRATION, tomasLines } from './dialogue.js';
import { mulberry32 } from './random.js';
import { startWalk, stepWalk } from './walk.js';

export const EVENT_NONE = 0;
export const EVENT_END = 1;

/** Hotspots for a scene, filtered by what the keeper has already done. */
function hotspotsFor(scene, flags, shipX, gull) {
  if (scene === 'cliff') {
    const list = [
      { id: 'ship', x: shipX, y: 318, r: 95, label: 'Look at the steamer', action: 'look:ship' },
      { id: 'tomas', x: 235, y: 498, r: 66, standX: 335, label: 'Talk to Old Tomas', action: 'talk' },
      { id: 'gull', x: gull.x, y: gull.y, r: 46, label: 'Look at the gull', action: 'look:gull' },
      { id: 'lighthouse', x: 1085, y: 285, r: 88, label: 'Look at the lighthouse', action: 'look:lighthouse' },
      { id: 'door', x: 1052, y: 498, r: 62, label: 'Go inside', action: 'exit:workshop' },
    ];
    if (!flags.hasKey) {
      list.push({ id: 'keyHook', x: 985, y: 422, r: 34, label: 'Take the brass key', action: 'take:key' });
    }
    return list;
  }
  if (scene === 'workshop') {
    const list = [
      { id: 'window', x: 480, y: 218, r: 42, label: 'Look out the window', action: 'look:window' },
      { id: 'logbook', x: 765, y: 424, r: 44, label: 'Read the logbook', action: 'read:logbook' },
      { id: 'stairs', x: 1155, y: 488, r: 62, label: 'Climb to the lamp room', action: 'door:lamp' },
      { id: 'exitDoor', x: 88, y: 498, r: 58, label: 'Go outside', action: 'exit:cliff' },
    ];
    if (!flags.hasOil) list.push({ id: 'oilCan', x: 300, y: 382, r: 48, label: 'Take the oil can', action: 'take:oil' });
    if (!flags.hasWrench) list.push({ id: 'wrench', x: 615, y: 468, r: 42, label: 'Take the wrench', action: 'take:wrench' });
    if (!flags.hasMatches) list.push({ id: 'drawer', x: 905, y: 462, r: 48, label: 'Take the matches', action: 'take:matches' });
    return list;
  }
  // lamp room
  return [
    { id: 'lens', x: 640, y: 282, r: 96, label: 'Look at the lens', action: 'look:lens' },
    { id: 'window', x: 255, y: 248, r: 72, label: 'Look at the sea', action: 'look:window' },
    { id: 'lamp', x: 640, y: 442, r: 76, label: 'The lamp', action: 'use:lamp' },
    { id: 'crank', x: 905, y: 478, r: 54, label: 'The lens crank', action: 'use:crank' },
    { id: 'stairsDown', x: 110, y: 498, r: 58, label: 'Go downstairs', action: 'exit:workshop' },
  ];
}

/** Where the keeper appears when he enters a scene. */
const ENTRY_X = { cliff: 1000, workshop: 170, lamp: 220 };

export class World {
  constructor(seed) {
    this.seed = seed >>> 0;
    this.reset();
  }

  reset() {
    const rng = mulberry32(this.seed);
    this.stars = [];
    for (let i = 0; i < 110; i += 1) {
      this.stars.push({ x: rng() * VIEW.width, y: rng() * 330, r: 0.6 + rng() * 1.4, phase: rng() * Math.PI * 2 });
    }
    this.screen = 'title'; // title | play | end
    this.scene = 'cliff';
    this.time = 0;
    this.keeper = { x: 640, targetX: 640, facing: 1, walking: false, bob: 0 };
    this.inventory = [];
    this.selected = null;
    this.flags = {
      hasKey: false, hasOil: false, hasWrench: false, hasMatches: false,
      doorUnlocked: false, lampFilled: false, crankFixed: false, lampLit: false,
      logRead: false, metTomas: false,
    };
    this.talked = new Set();
    this.dialogue = null; // { lines: [[speaker, text]], index }
    this.pending = null; // hotspot the keeper is walking to
    this.hover = null;
    this.ending = null; // 'lit' | 'late'
    this.pendingEnd = 0; // seconds of lamp flare before the ending screen
    this.beamAngle = -0.6;
    this.particles = [];
    this.solved = 0; // puzzle steps solved, out of 4
    this.gullT = rng() * 10;
  }

  /** Fresh run, straight into play (the title screen is skipped). */
  startGame() {
    this.screen = 'play';
  }

  get sceneName() {
    return SCENE_NAMES[this.scene];
  }

  get floorY() {
    return FLOOR[this.scene];
  }

  /** Seconds left before the steamer reaches the reef. */
  get timeLeft() {
    return Math.max(0, SHIP_TIME - this.time);
  }

  /** The steamer's x on the horizon, creeping toward the rocks at x 950. */
  get shipX() {
    return 200 + (this.time / SHIP_TIME) * 720;
  }

  /** The gull's drawn position, so its hotspot follows the bird. */
  get gullPos() {
    return {
      x: 700 + Math.sin(this.gullT * 0.16) * 190,
      y: 168 + Math.sin(this.gullT * 0.55) * 22,
    };
  }

  hotspots() {
    return hotspotsFor(this.scene, this.flags, this.shipX, this.gullPos);
  }

  hotspotAt(x, y) {
    for (const h of this.hotspots()) {
      if (Math.hypot(x - h.x, y - h.y) <= h.r) return h;
    }
    return null;
  }

  /** Inventory slot index under (x, y), or -1. Slots match render.js. */
  slotAt(x, y) {
    if (y < STRIP.y || y > STRIP.y + STRIP.height) return -1;
    const startX = 484;
    for (let i = 0; i < 4; i += 1) {
      const sx = startX + i * 80;
      if (x >= sx && x <= sx + 72) return i;
    }
    return -1;
  }

  /** True when nothing is in motion and no dialogue is open. */
  idle() {
    return !this.keeper.walking && this.pending === null && this.dialogue === null;
  }

  // ---- dialogue ----

  openDialogue(lines) {
    this.dialogue = { lines, index: 0 };
  }

  advanceDialogue() {
    if (!this.dialogue) return;
    this.dialogue.index += 1;
    if (this.dialogue.index >= this.dialogue.lines.length) this.dialogue = null;
  }

  narrate(text) {
    this.openDialogue([['', text]]);
  }

  // ---- clicking ----

  clickAt(x, y) {
    if (this.screen === 'title') {
      this.startGame();
      return;
    }
    if (this.screen === 'end') {
      this.reset();
      this.startGame();
      return;
    }
    if (this.dialogue) {
      this.advanceDialogue();
      return;
    }
    const slot = this.slotAt(x, y);
    if (slot >= 0) {
      const item = this.inventory[slot];
      if (item) this.selected = this.selected === item ? null : item;
      return;
    }
    const hotspot = this.hotspotAt(x, y);
    if (hotspot) {
      // Stand beside the person, not on top of him.
      this.walkTo(hotspot.standX ?? hotspot.x, hotspot);
      return;
    }
    // Empty floor: just walk there.
    this.walkTo(x, null);
  }

  walkTo(x, hotspot) {
    const clamped = Math.max(WALK_RANGE.min, Math.min(WALK_RANGE.max, x));
    startWalk(this.keeper, clamped);
    this.pending = hotspot;
  }

  // ---- the walk and the clock ----

  step(dt) {
    if (this.screen !== 'play') {
      // The ending screen keeps its own slow motion: the beam turns.
      if (this.screen === 'end' && this.ending === 'lit') this.beamAngle += dt * 0.25;
      return EVENT_NONE;
    }
    // The clock runs while the keeper is free, never while he is talking.
    if (!this.dialogue) {
      this.time += dt;
      if (this.time >= SHIP_TIME) {
        this.ending = 'late';
        this.screen = 'end';
        return EVENT_END;
      }
    }
    this.gullT += dt;
    if (this.pendingEnd > 0) {
      this.pendingEnd -= dt;
      this.beamAngle += dt * 0.9;
      if (Math.random() < 0.5) {
        this.particles.push({
          x: 640 + (Math.random() - 0.5) * 90,
          y: 430 + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 30,
          vy: -40 - Math.random() * 60,
          life: 0.8 + Math.random() * 0.7,
          age: 0,
        });
      }
      if (this.pendingEnd <= 0) {
        this.screen = 'end';
        return EVENT_END;
      }
    }
    for (const p of this.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
    // The walk.
    if (stepWalk(this.keeper, dt) === 'arrived') {
      const hotspot = this.pending;
      this.pending = null;
      if (hotspot) this.doHotspot(hotspot);
    }
    return EVENT_NONE;
  }

  // ---- hotspots: what happens on arrival ----

  doHotspot(hotspot) {
    const item = this.selected;
    if (item) {
      this.selected = null;
      this.useItem(item, hotspot);
      return;
    }
    const [verb, arg] = hotspot.action.split(':');
    if (verb === 'look') {
      this.narrate(NARRATION[arg]);
      return;
    }
    if (verb === 'take') {
      this.takeItem(arg);
      return;
    }
    if (verb === 'talk') {
      this.flags.metTomas = true;
      this.openDialogue(tomasLines(this.flags, this.talked, this.timeLeft));
      return;
    }
    if (verb === 'read') {
      this.flags.logRead = true;
      this.openDialogue(LOGBOOK_LINES);
      return;
    }
    if (verb === 'exit') {
      this.changeScene(arg);
      return;
    }
    if (verb === 'door') {
      if (!this.flags.doorUnlocked) {
        this.narrate(NARRATION.doorLocked);
        return;
      }
      this.changeScene('lamp');
      return;
    }
    if (verb === 'use') {
      if (arg === 'lamp') {
        if (!this.flags.lampFilled) this.narrate(NARRATION.lampEmpty);
        else if (!this.flags.crankFixed) this.narrate(NARRATION.lampFilled);
        else this.narrate(NARRATION.lampReady);
        return;
      }
      if (arg === 'crank') {
        this.narrate(this.flags.crankFixed ? NARRATION.crankFixed : NARRATION.crankJammed);
      }
    }
  }

  takeItem(id) {
    this.flags[`has${id[0].toUpperCase()}${id.slice(1)}`] = true;
    this.inventory.push(id);
    const key = { key: 'keyTaken', oil: 'oilTaken', wrench: 'wrenchTaken', matches: 'matchesTaken' }[id];
    this.narrate(NARRATION[key]);
  }

  /** Using an inventory item on a hotspot. */
  useItem(itemId, hotspot) {
    const action = hotspot.action;
    if (action === 'door:lamp') {
      if (itemId === 'key' && !this.flags.doorUnlocked) {
        this.flags.doorUnlocked = true;
        this.solved += 1;
        this.narrate(NARRATION.useKeyOnDoor);
        return;
      }
      this.narrate(NARRATION.noUse);
      return;
    }
    if (action === 'use:lamp') {
      if (itemId === 'oil') {
        if (this.flags.lampFilled) {
          this.narrate(NARRATION.wrongOrderOil);
          return;
        }
        this.flags.lampFilled = true;
        this.solved += 1;
        this.inventory = this.inventory.filter((i) => i !== 'oil');
        this.narrate(NARRATION.useOilOnLamp);
        return;
      }
      if (itemId === 'matches') {
        if (!this.flags.lampFilled) {
          this.narrate(NARRATION.wrongOrderMatches);
          return;
        }
        if (!this.flags.crankFixed) {
          this.narrate(NARRATION.matchesNoCrank);
          return;
        }
        this.flags.lampLit = true;
        this.solved += 1;
        this.inventory = this.inventory.filter((i) => i !== 'matches');
        this.narrate(NARRATION.useMatchesOnLamp);
        this.pendingEnd = 2.5;
        this.ending = 'lit';
        return;
      }
      this.narrate(NARRATION.noUse);
      return;
    }
    if (action === 'use:crank') {
      if (itemId === 'wrench') {
        if (this.flags.crankFixed) {
          this.narrate(NARRATION.wrongOrderWrench);
          return;
        }
        this.flags.crankFixed = true;
        this.solved += 1;
        this.narrate(NARRATION.useWrenchOnCrank);
        return;
      }
      this.narrate(NARRATION.noUse);
      return;
    }
    this.narrate(NARRATION.noUse);
  }

  changeScene(scene) {
    this.scene = scene;
    this.keeper.x = ENTRY_X[scene];
    this.keeper.targetX = this.keeper.x;
    this.keeper.walking = false;
    this.pending = null;
    this.dialogue = null;
  }

  /** One line for the objective strip, so the player always knows the next step. */
  objective() {
    if (this.flags.lampLit) return 'The light is lit.';
    if (this.flags.crankFixed && this.flags.lampFilled) return 'Light the lamp — strike a match.';
    if (this.flags.lampFilled) return 'The lamp is full. Free the jammed crank with the wrench.';
    if (this.flags.doorUnlocked) return 'The lamp room is open. Fill the lamp with oil.';
    if (this.flags.hasKey && this.flags.hasOil) return 'Key and oil in hand. Unlock the lamp-room door with the key.';
    if (this.flags.hasKey) return 'You have the key. The oil can is on the workshop shelf.';
    if (this.flags.metTomas) return 'Take the brass key by the door, then go inside.';
    return 'Talk to Old Tomas — the steamer is coming.';
  }
}
