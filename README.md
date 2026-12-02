# Embergarden — a firefly harvest

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Kyoren7705/makefun-arcade-game-20261202/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Kyoren7705/makefun-arcade-game-20261202/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

Entry for the make.fun bounty [Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000) ($100, top 50 share it).

You are Luma, a firefly in a night garden. Gather every dew-orb, dodge the
thorn-mites closing in, and pop them with a pulse of light. Each cleared wave
brings more orbs, faster mites, and from wave 2 a golden moonpetal worth 500.
Three lives, a combo that grows as you harvest without pause, and a garden
that sleeps only when your last light goes out.

## How to play

- **Move** — WASD or arrow keys (the firefly follows your mouse aim)
- **Pulse** — Space or mouse click: a ring of light that pops nearby mites
- **Pause** — P · **Mute** — M · **Restart** — R
- **Goal** — collect every dew-orb to clear the wave; the game ends when your
  three lives are gone, and the game-over screen shows your final score.

## What it is

A complete arcade game in plain static files: `game/index.html` and its ES
modules, no library and no network request, all art drawn in code and all
sounds synthesized with WebAudio. `main.ts` (Node 22) hands the entry in: it
copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library.

Play it locally with `node serve.ts`, then open http://localhost:8080.
