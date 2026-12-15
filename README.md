# Twin Postcards — Seven Shifts

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Saripudin7/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Saripudin7/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game about twin postcards. Every postcard arrives
twice — an original and its twin — and somewhere between the two, seven
things quietly shifted: a gull slipped away, a roof changed colour, a moon
slid west. Find all seven before the postman comes.

## How to play

- **Click either picture** where the twins differ. A gold ring stamps the
  find on both postcards and the "still hiding" counter drops.
- **Wrong guesses cost 5 seconds** and break your streak. Consecutive finds
  build a streak multiplier (100, 125, 150, … points).
- **Hints** (`H`, 3 per postcard, −50 points) circle one hiding shift.
- **Keyboard**: arrow keys move the dashed ring (`Shift` for fine steps),
  `Enter` marks a guess, `Tab` switches picture, `1`–`6` jump between
  postcards, `P` pauses, `R` restarts, `M` mutes.
- Finish with time to spare for a time bonus and up to ★★★ per postcard.

## The six postcards

1. **Harbor Dawn** — a fishing harbour at first light (easy, generous rings)
2. **Pine Camp** — a tent under violet dusk
3. **Night Market** — lanterns over the evening stalls
4. **Snow Cabin** — first snow on the little cabin
5. **Desert Oasis** — palms and still water at noon
6. **Coral Reef** — a quiet garden under the sea (tightest rings, shortest clock)

42 shifts in all. Difficulty rises through smaller click rings, shorter
clocks and sneakier changes (drifts and resizes join the recolours and
vanishings).

## Running it

Static files, no build step, no network: serve `game/` with any static
server (or open `game/index.html`) in a desktop browser.

```
python3 -m http.server -d game 8080
```

Source layout: `game/src/scenes.js` (the six postcards and their shifts),
`game/src/render.js` (the SVG picture painter), `game/src/main.js` (game
flow, guessing, clock, keyboard), `game/src/audio.js` (synthesized sounds),
`game/style.css` (paper-and-postage styling). `main.ts` hands the entry in
for make.fun: it copies `game/` and `screenshots/` to the output directory
and writes `dossier.json` with the kit's `buildDossier`.

## License

MIT — see [LICENSE](LICENSE).
