# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/thesablengkw/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/thesablengkw/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Turkey Run — Gobble or Be Gobbled is an original, fully offline browser escape game. Play as PARDON, a turkey sprinting for the Freedom Gate on Thanksgiving morning, chased by Farmer Jed with his carving knife raised. Dodge hay bales and fences, duck under carving-knife gates, and never stop in front of a hot oven across three zones — the Barnyard, the Harvest Fields at dusk, and the oven-lit Kitchen Yard at night. Grab corn for score and combo, chase golden corn for a 2x window, and reach the Freedom Gate at 2400 m: two stumbles inside 4.5 seconds and Jed catches you. The game is a 3-lane Three.js runner with a pure, seeded simulation (every generated chunk is path-search proven solvable), procedural multi-part turkey and farmer characters, three mood lighting rigs with ACES tone mapping, and synthesized Web Audio sound — no files, no network. Keyboard and mouse controls; the HUD tracks score, distance, zone, feather lives, the chase meter, corn, combo and speed.

## Run it

```sh
node serve.ts        # then open http://localhost:8080 to play
node main.ts         # build the hand-in output (game, screenshots, dossier.json)
```

## Controls
- Left / Right or A / D: change lane
- Up / W / Space: jump
- Down / S: duck under knife gates
- P: pause, Enter: start / restart
- Mouse: click buttons; click the left or right third of the screen to change lane

---
<sub>Entered on [make.fun](https://make.fun/?ref=thesablengkw&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
