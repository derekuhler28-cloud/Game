# Blockhaven Stories — 10 vertical 3D shorts

Ten original 50–57 second vertical (1080×1920, 30 fps) 3D story videos for ages 13–16, set in
**Blockhaven**: a blocky town where item drops are almost impossibly rare
(a Common you see maybe twice in your life, a Rare means you're lucky, a Mythic is legend).
Each one opens on a hard hook, builds to a twist with an antagonist, and ends on a "PART 2?" cliffhanger.

| # | Title | Hook | Antagonist |
|---|-------|------|------------|
| 1 | The Gray Key | Nobody's seen a drop in 12 years — then one hits Kai on the head | Vex, the rich kid with the school's only Rare |
| 2 | Drop Day | Once a year the sky drops ONE item for 50,000 people | Dax, the mayor's son with a magnet glove |
| 3 | 9,999 Misses | Leo has missed 9,999 drops in a row | Rook, who steals every drop near him |
| 4 | The Broken Compass | Nova's only drop is a compass that just spins | Sable, a masked drop hunter |
| 5 | Empty Hands | A thief stole 9 items in a week — Zane has nothing to steal | The Hollow (Captain Brax) |
| 6 | The 1-Coin Necklace | Ivy sold grandma's necklace for 1 coin | Crowe, the collector |
| 7 | Zero Damage | Finn's sword does 0 damage | Brakk, the undefeated champion |
| 8 | The Dud Egg | Tess's once-in-a-lifetime pet egg is "dead" | Kira and her Epic fox |
| 9 | Two Hands, One Drop | Two rivals grab the same drop at the exact same time | Cole, then the Shade |
| 10 | The Drop Machine | What if drops are fired into the sky on purpose? | Lord Halden and the council |

Finished videos are in `out/`.

## How it works
- `engine/engine.js` — Three.js engine: blocky avatars with expressions and poses, town environments
  (street, school, plaza, clock tower, market, arena, rooftops, room, forest, machine), item drops with
  rarity beams, shockwaves, auras, particles, bloom, camera moves, and Shorts-style animated captions.
- `engine/stories.js`, `engine/stories_more.js` — the ten scripts as scene timelines (camera, actors, fx, text).
- `tools/audio.py` — procedural music (mood follows each scene) plus timed sound effects.
- `tools/render.js` — renders every frame in headless Chromium, encodes H.264, muxes the soundtrack.

```bash
npm install
node tools/dump.mjs                 # export timelines for the audio generator
node tools/render.js 0              # renders out/01-the-gray-key.mp4 (story index 0–9)
node tools/preview.js 0 1,5,10      # quick still frames for checking a story
```
