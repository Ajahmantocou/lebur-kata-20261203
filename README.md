# Lebur Kata — ramu kata, temukan maknanya

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Ajahmantocou/lebur-kata-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Ajahmantocou/lebur-kata-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original Indonesian word game built for make.fun's
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
bounty ($100 in USDC).

**The twist — word alchemy.** Pick two word cards from your hand and fuse them
in the crucible. If they form a real Indonesian compound, the new word bursts
out with its meaning and joins your discovery book: MATA + HARI = MATAHARI,
BINTANG + LAUT = BINTANG LAUT, KUPU + KUPU = KUPU-KUPU. Chain discoveries
without a miss to raise your combo multiplier (×2 up to ×5); rare discoveries
pay 250 points. One round lasts 120 seconds — how many of the 24 compounds
can you find?

**How to play:** click a card (or press 1–8) to select it, select a second
card, then press LEBUR or Enter. A pair that does not fuse resets your combo.
The title screen carries the full rules, so the game explains itself.

## Run it

Serve `game/` on any static server — no build step, no network:

```sh
node serve.ts
# open http://localhost:8080
```

Or hand the entry in exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-game.ts` library.

**Verified before submission:** the rules engine passes 26/26 logic tests in
Node (fusions, combos, timer, deterministic dealing, all four screenshot
scenes); the input path passes 5/5 end-to-end tests (keyboard and click);
all four screenshots are real 1280×720 renders of the game's own code and
were inspected visually; `dossier.json` is byte-identical across two runs.

## Structure

- `game/src/words.js` — the hand-curated deck and the 24 fusions with meanings
- `game/src/fusion.js` — the rules: selection, fusing, combos, timer, score
- `game/src/render.js` — everything drawn on the canvas
- `game/src/input.js` — mouse and keyboard, turned into game verbs
- `game/src/audio.js` — small synthesized blips (Web Audio, no files)
- `game/src/shots.js` — the four deterministic screenshot scenes
- `game/src/main.js` — boot and the fixed-step loop
- `game/src/random.js` — the seeded random behind the deal

---

<sub>Entered on [make.fun](https://make.fun/?ref=tidy-ibis-49&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
