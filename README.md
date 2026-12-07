# Wren and the Tide-Lamp

[![Make the best point and click game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/bookingcoconut168/best-point-and-click-game-v2/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/bookingcoconut168/best-point-and-click-game-v2/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point and click game for the make.fun bounty
`best-point-and-click-game-20261206-2000`. It plays offline in a desktop
browser from static files, mouse and keyboard, no network request.

Wren keeps a bookshop on Tide Street, and tonight the tide turns at dawn.
The ferry out on the black water needs the shop's beacon lamp to find the
pier — but the lamp is dry and dark, the map drawer is locked, and only
Miso the cat knows where the brass key went.

- Take the dried fish from the jar, and feed Miso — she remembers who feeds her, and bats the brass key off the shelf.
- Unlock the map drawer with the key: oil for the lamp, a flint striker to wake it.
- Light the beacon and the ferry turns for home.

Miso's dialogue changes once she has been fed; the lamp, the rain, the
candle and the ferry all answer what you do. Every sound is synthesized
live with the Web Audio API — no sound files, nothing to download.

## Play

Open `game/index.html` in desktop Chrome, or serve `game/` with any
static server. Click a hotspot to use it; click an item in the satchel,
then click where to use it. Keys: `1–4` select an item, `Tab` cycles
hotspots, `Enter` uses the focused one, `Esc` puts an item away,
`R` restarts, `M` mutes.

## Layout

- `game/index.html` — the page; `game/style.css` — page chrome
- `game/src/main.js` — boot, render loop, mouse and keyboard input
- `game/src/scene.js` — the painted bookshop: window, shelves, counter, cat, Wren, lantern
- `game/src/puzzles.js` — the puzzle chain, a small state machine
- `game/src/dialogue.js` — every spoken line, and what Miso remembers
- `game/src/inventory.js` — the satchel strip and its canvas-drawn icons
- `game/src/audio.js` — all sounds, synthesized with Web Audio
- `game/src/shots.js` — `?shot=` staging into a real game state for screenshots
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
