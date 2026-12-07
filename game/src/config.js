// The Last Light — shared constants: canvas, scenes, timing, items.
// A lighthouse keeper's final night: the lamp is dark, a steamer is bearing
// down on the rocks, and the keeper must relight it before the ship arrives.

export const VIEW = { width: 1280, height: 720 };

// The play area ends where the inventory strip begins.
export const FLOOR = { cliff: 560, workshop: 560, lamp: 560 };
export const STRIP = { y: 644, height: 76 };
// The dialogue box sits under the HUD at the top, so the keeper and the
// person he is talking to stay visible while the words are on screen —
// the scene, not the box, is what the player is looking at. It stops at
// x 1000, so on the cliff it never covers the moon or the lamp-room glass.
export const DIALOGUE = { y: 56, height: 120, x: 120, width: 880 };

// The steamer reaches the reef after this many seconds of play.
export const SHIP_TIME = 360;
export const WALK_SPEED = 175;

// Walkable x range on each scene's floor.
export const WALK_RANGE = { min: 70, max: 1210 };

// Scene order for the story: cliff -> workshop -> lamp room.
export const SCENES = ['cliff', 'workshop', 'lamp'];
export const SCENE_NAMES = {
  cliff: 'The Cliff Path',
  workshop: 'The Workshop',
  lamp: 'The Lamp Room',
};

// Inventory items, in the order they are found.
export const ITEMS = {
  key: { name: 'Brass Key', blurb: 'The lamp-room key, warm from its hook by the door.' },
  oil: { name: 'Oil Can', blurb: 'Heavy. Lamp oil, enough for one long night.' },
  wrench: { name: 'Wrench', blurb: 'Pitted with rust, but the jaws still bite.' },
  matches: { name: 'Matches', blurb: 'A box of matches, dry as bone. Strike one and she burns.' },
};

// Night palette, shared by every painter.
export const PALETTE = {
  skyTop: '#0a1030',
  skyMid: '#1b2450',
  horizon: '#3a2f5e',
  sea: '#0d1f38',
  seaLight: '#274b6d',
  moon: '#f4ead0',
  rock: '#232838',
  rockTop: '#39415a',
  grass: '#2c4632',
  tower: '#e8e0cc',
  towerBand: '#a03d2e',
  wood: '#4a3220',
  woodLight: '#6b4c2f',
  brass: '#c9a227',
  brassDark: '#8a6d1a',
  glass: '#9fc6e8',
  beam: 'rgba(255, 236, 170, 0.55)',
  keeperCoat: '#3d4a68',
  keeperSkin: '#e8b98a',
  lantern: '#ffb347',
  ink: '#0c0e18',
  paper: '#f2e8d5',
  gold: '#e8c25a',
};
