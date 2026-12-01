# Sunpatch Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/deepwhite001/best-gardening-game-20261201-2200-entry/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/deepwhite001/best-gardening-game-20261201-2200-entry/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A tiny original gardening game for the make.fun "Make the best gardening game" bounty.
Plant seeds, water the beds, harvest ripe crops, and sell them — earn 300 coins
before Winter ends. Every season crowns a star crop that yields +1.

## How to play

- **Plant** (key `1`): pick a seed in the seed inventory, click an empty bed.
- **Water** (key `2`): the watering can holds 6 waters — click a bed to soak it.
  Watered crops grow overnight; rain waters everything, heatwaves dry beds fast.
- **Harvest** (key `3`): ripe crops glow gold — click to gather them into the basket.
- **End Day** (key `N`): crops grow, the calendar advances, new weather rolls in.
- **Sell Harvest**: turn the basket into coins. **Refill Can** (key `R`): free at the well.

Six original crops — Moon Lettuce, Ember Carrot, Lantern Tomato, Sunny Sunflower,
Pocket Pumpkin, Dusk Berry — each with its own schedule, price, and look.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome.
No network requests, no build step, no libraries — just the files under `game/`.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to
the output directory and writes `dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots under `screenshots/` are real renders of the game's own code in a
browser (cover first by name).
