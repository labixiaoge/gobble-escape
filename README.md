# Gobble Escape — A Turkey's Thanksgiving Breakout

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/labixiaoge/gobble-escape/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/labixiaoge/gobble-escape/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

![turkey-run-game-01](https://make.fun/c/turkey-run-game-01)
![Node 22](https://img.shields.io/badge/node-%3E%3D22.18-brightgreen)

## About

Thanksgiving dinner is at 6. The oven is hot, the carving knife is out, and
Farmer Buck is right behind you. You are the turkey, and you are not going to
be dinner. Run 1500 metres down the farm lane to the Pardon Gate — jump the
ovens, fences and hay bales, slide the gravy slicks, time the falling carving
knives, grab corn for points and golden feathers to heal a life. Three
stumbles and the farmer catches you.

A complete 2D runner that plays in a desktop browser from static files, with
no network request: title screen, a run with a HUD (score, distance, lives,
progress to the Pardon Gate), caught and escaped end screens, and restart.
Keyboard and mouse: **Space / click** to jump (twice for a double jump),
**↓** to slide, **P** to pause, **M** to mute. Sounds are synthesized live
with WebAudio — no audio files.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` through any static server. The game needs no build
step and loads nothing from the network.

## Screenshots

The game poses its own screenshots: `?shot=start`, `?shot=play`, `?shot=end`
and `?shot=escape` (each with `&seed=1`) render the title, a mid-run frame,
the caught screen and the escaped screen. See `shots.json`.

## Files

- `game/index.html` + `game/src/*.js` — the game (canvas, ES modules, no libraries)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `serve.ts` — tiny static server for local play-testing
- `shots.json` — the four screenshot poses
- `vendor/makefun-game.ts` — the make.fun library, copied from the kit unchanged

## License

MIT. All art, sound and names are original, drawn and synthesized for this entry.
