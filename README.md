# The Last Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/fhbds156/last-light/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/fhbds156/last-light/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point-and-click adventure for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

The lamp is dark. A steamer is bearing down on the rocks, and Elias, the
lighthouse keeper, has one night to relight it. Walk the cliff path, the
workshop and the lamp room; talk to Old Tomas, who remembers what you have
already done; and solve the chain the logbook lays out — fill the lamp, free
the crank, strike the match — before the ship reaches the reef.

## How to play

- **Click** to walk. Click a person or a thing to look at it, take it, or
  talk to it.
- **Click an object in your pack**, then click where to use it.
- **Space / Enter** advances a conversation; **Escape** puts an object away.
- The ship's clock is at the top right. If it reaches the reef first, the
  night ends badly — click to try again.

## Play it

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

All art is painted on canvas and all sound is synthesized with WebAudio.
The game is plain static files under `game/` and makes no network requests.

## Layout

- `game/index.html` — the page
- `game/src/main.js` — bootstrap and game loop
- `game/src/world.js` — scenes, hotspots, inventory, puzzles, the clock
- `game/src/dialogue.js` — every word: Tomas, the logbook, the narration
- `game/src/walk.js` — the keeper's walk
- `game/src/render.js` — all the painting
- `game/src/input.js` — mouse input
- `game/src/audio.js` — synthesized sounds
- `game/src/shots.js` — the screenshot scenes (real play, scripted clicks)
- `game/src/config.js`, `game/src/random.js` — constants and the seeded RNG
- `main.ts` — the hand-in program (copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json`)
