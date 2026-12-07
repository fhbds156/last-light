// Every word in the game: Old Tomas's dialogue (he remembers what the
// keeper has already done), the logbook, and the keeper's own narration.
// Tomas's stage is read off the world's flags, so talking to him twice at
// the same stage gives a short reminder instead of the same speech again.

/** Tomas's stage from the flags: 0 first meeting, 1 key in hand, 2 lamp filled, 3 lit. */
export function tomasStage(flags) {
  if (flags.lampLit) return 3;
  if (flags.lampFilled) return 2;
  if (flags.hasKey) return 1;
  return 0;
}

const TOMAS_LINES = {
  0: [
    ['Old Tomas', "Elias! The lamp's dark, and there's a steamer bearing down on the rocks — running without lights, the fool."],
    ['Old Tomas', "You've got maybe ten minutes before she's on the reef. Ten minutes, keeper."],
    ['Elias', 'Then I had better stop talking and start climbing.'],
  ],
  1: [
    ['Old Tomas', "Key in hand, good. The oil can's on the workshop shelf, the wrench on the bench — mind the steps, they're slick with salt."],
    ['Old Tomas', "And read the logbook if you've forgotten the order. Fill her, free the crank, then strike the match."],
  ],
  2: [
    ['Old Tomas', 'I can see you up there, keeper! The lamp is full — now the crank, lad, she seized in the gale. Give her the wrench.'],
  ],
  3: [
    ['Old Tomas', "She's turning! The steamer's turning away from the rocks! You did it, Elias — you did it!"],
    ['Elias', 'The light is lit. The light is lit, and the sea can wait one more night.'],
  ],
};

const TOMAS_REPEAT = {
  0: [['Old Tomas', 'Ten minutes, keeper. The key hangs by the door. Go.']],
  1: [['Old Tomas', 'Oil, wrench, matches. In that order, and mind the steps.']],
  2: [['Old Tomas', 'The crank, lad. The wrench. Then a match.']],
  3: [['Old Tomas', 'A fine night to be a keeper, Elias. A fine night.']],
};

/** Stage 1 with the clock nearly out: Tomas can see the steamer on the rocks. */
const TOMAS_URGENT_1 = [
  ['Old Tomas', "She's on the rocks, Elias — look at her! Less than a minute before she strikes!"],
  ['Old Tomas', 'The oil is in your pack. Get up that tower and light her — NOW!'],
];
const TOMAS_URGENT_REPEAT_1 = [['Old Tomas', 'Less than a minute, keeper. Up the tower — light her!']];

/** Lines for talking to Tomas now; `talked` is the set of stages already heard. */
export function tomasLines(flags, talked, timeLeft = 360) {
  const stage = tomasStage(flags);
  if (stage === 1 && timeLeft < 60) {
    if (talked.has('urgent1')) return TOMAS_URGENT_REPEAT_1;
    talked.add('urgent1');
    return TOMAS_URGENT_1;
  }
  if (talked.has(stage)) return TOMAS_REPEAT[stage];
  talked.add(stage);
  return TOMAS_LINES[stage];
}

export const LOGBOOK_LINES = [
  ['The Logbook', "Keeper's log — 6 December. The lens crank seized in last week's gale. Oil low. Matches in the drawer."],
  ['The Logbook', 'If the lamp ever goes dark with a ship in the roads: fill the lamp, free the crank, and strike a match. In that order.'],
  ['Elias', 'Fill her. Free her. Light her. Right.'],
];

export const NARRATION = {
  ship: "A steamer, running dark, straight for the rocks. Ten minutes, maybe less — and every one of them counts.",
  gull: 'A gull, screaming at the wind. Even the birds know the light is out.',
  lighthouse: "The tower stands as it always has. The lamp room is dark — and a dark lamp is a lie the sea does not forgive.",
  lampEmpty: 'The lamp is dry as a bone. She needs oil before she will burn.',
  lampFilled: 'The lamp is full and waiting. The crank is next — it has not turned since the gale.',
  lampReady: 'Oil in, crank free. One match, and the light will burn again.',
  crankJammed: "The crank will not budge. It seized in the gale — it needs the wrench, and a strong arm.",
  crankFixed: 'The crank turns, smooth as a prayer. The lens is ready to turn.',
  doorLocked: 'Locked. The lamp-room door, and the key hangs by the door below.',
  doorUnlocked: 'The key turns. The lamp room is open — oil, crank, match, and the night is ours.',
  stairs: 'The stairs wind up into the dark of the tower. The lamp room is at the top.',
  drawer: 'Matches, dry as bone. The keeper always kept a full box by the bench.',
  bench: 'The workbench: oil stains, a spare wick, and the wrench where I left it.',
  shelf: 'Shelves of lamp oil, wicks and rags. The oil can is the heavy one, on the left.',
  window: 'Through the glass, the steamer is closer now. Her lights are still dark.',
  lens: 'The great lens, clean as the day it was ground. It only needs the light behind it.',
  keyTaken: 'The brass key, warm from its hook. The lamp room is mine to open now.',
  oilTaken: 'The oil can, heavy in my hand. Enough for one long night.',
  wrenchTaken: 'The wrench. Pitted with rust, but the jaws still bite.',
  matchesTaken: 'Matches. One strike, and the night ends.',
  useKeyOnDoor: 'The key turns with a click that sounds like the whole tower breathing out.',
  useOilOnLamp: 'I fill the lamp to the brim. The oil catches the last of the moonlight.',
  useWrenchOnCrank: 'The wrench bites, the crank groans — and turns. Free at last.',
  useMatchesOnLamp: 'I strike the match. The wick catches. The light is lit.',
  wrongOrderOil: 'The lamp is already full. Oil is not what she needs now.',
  wrongOrderWrench: 'The crank already turns. Leave the wrench be.',
  wrongOrderMatches: 'Not yet — the lamp is dry. She needs oil first.',
  matchesNoCrank: 'The wick catches, flares — and dies. The lens cannot turn while the crank is jammed.',
  noUse: 'That will not help here.',
};
