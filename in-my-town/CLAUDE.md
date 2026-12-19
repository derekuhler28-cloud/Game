# In My Town — short story videos

First-person story shorts ("In my town, …") for Instagram and YouTube Shorts.
Everything is made with code: a 3D blocky world in Three.js, rendered in headless
Chrome, voiced with Kokoro and finished with ffmpeg. The original brief is `IN-MY-TOWN.md`.

## The rules (never break these)

1. **Real 3D**, with depth, light and soft shadows. No flat 2D, stock footage or slideshows.
2. **Square, blocky people** (box head, body, arms, legs and eyes) with our own look, not copied from any game.
3. **Nothing passes through anything** in any frame: limbs, hair, hats, held things, animals and wings,
   against people, props, floors and walls. The automatic collision check must report **0 hits** before the final render.
4. **First person** narration: "In my town…", "I", "my".
5. **The voice matches the main character's gender**, sounds natural and is free to use (Kokoro, Apache-2.0).
6. **The main character is special and always on screen**, in every shot.
7. **Length**: 01–10 are 65–85 s. From 11 on, the user asked for **50–60 s** (YouTube Shorts); `verify.py`'s `long_enough` flag uses the old 61 s rule, so ignore it for these.
8. **Every outdoor shot has a background town and atmosphere**: low-detail houses around the main set, trees,
   clouds, haze or fog, floating particles, and distant hills. The user asked for this on every video.
   `ground()` adds it automatically (see Backdrop below), so never switch it off for an outdoor shot.

Format: 1080x1920 vertical at 30 fps, MP4 (H.264 + AAC). The story starts on the first word, with no intro,
logo or title. A new shot every 3–6 s, matched to the narration. Big bold captions of 2–4 words with the current
word highlighted, kept out of the bottom 20% and away from the right edge. Quiet music under the voice, plus sound
effects on big moments. Bright, toy-like look, and each town gets its own palette and accent colour.

Story pattern for new plots: first person, a main character who is special, a voice that matches them, a twist or
joke at the end, and 50–60 s long (the current length the user wants).

## Layout

```
IN-MY-TOWN.md            the original brief
engine/                  the reusable engine (runs in the browser)
  core.js                THREE, maths, easing, rng, box/block (rounded boxes), colliders
  people.js              Person (blocky rig, faces, blink, lip sync), pose helpers, walkPath
  animals.js             quadruped, bird, frog, snail, dragon, turtle, whale
  world.js               ground, houses, trees, signs, text3D, props (car, table, door, sock, key, map …)
  kit.js                 townsperson, crowd, street, room, backdrop (background town + atmosphere), lowHouse
  fx.js                  glow, burst, precip (rain/snow), lightning, beam, waves, pointLight
  captions.js            word-highlight captions
  collide.js             oriented-box collision test
  stage.js / story.js    renderer, palette, shots, camera, sound cues
tools/
  tts.py                 story.json -> voice.wav + words.json (Kokoro, rubberband pitch, faster-whisper timings)
  render.js              --report | --stills | --check | --video (Playwright + Chromium)
  audio.py               music (by mood) + sound effects + voice -> mix.wav
  make.sh                the whole pipeline for one video
  verify.py              checks the finished file (length, format, black/frozen frames, words heard)
videos/NN-slug/
  story.json             title, accent colour, voices, lines   (the script)
  scene.js               cast, shots, camera, music and sfx cues (the film)
  out/                   voice.wav, words.json, shots.json, cues.json, collisions.json, contact.jpg, verify.json
finished/                "NN Title.mp4" for every video, and captions.md
models/                  kokoro-v1.0.onnx, voices-v1.0.bin (not in git; download from the kokoro-onnx releases)
```

## Making a new video

1. Make `videos/NN-slug/story.json`:
   ```json
   { "title": "The Lost Things", "accent": "#ffd84d", "narrator": "june",
     "voices": { "june": { "voice": "af_sarah", "pitch": 1.12, "speed": 1.06 },
                 "boy":  { "voice": "am_puck",  "pitch": 1.34, "speed": 1.0 } },
     "lines": [ { "s": "june", "text": "In my town, it rains socks." },
                { "pause": 0.25 },
                { "s": "june", "text": "He just didn't want to ask for directions.", "gap": 1.2 } ] }
   ```
   Kids' voices are Kokoro voices pitched up 1.1–1.35 with tempo kept. A voice can be a blend
   (`"am_michael:0.5+am_puck:0.5"`). Every character who speaks gets their own voice.
2. Make the voice first: `python3 tools/tts.py videos/NN-slug`, which writes `out/voice.wav` and `out/words.json`.
   Check the length (65–85 s). Shots and captions are timed from `words.json`.
3. Write `scene.js` (see the API below). Copy a recent one (`10-the-lost-things`) as a starting point.
4. Iterate:
   - `node tools/render.js NN-slug --report` lists the shots with their lengths and flags any outside 3–6 s.
   - `node tools/render.js NN-slug --stills shots` saves a still from the middle of each shot, and `--stills 12.5,30`
     saves stills at chosen times. Look at them: is the main character on screen, are faces visible, is the town behind them?
   - `node tools/render.js NN-slug --check` runs the collision check over the whole video. It must end with `, 0 hits`,
     and the hits are in `out/collisions.json`.
   - `node tools/render.js NN-slug --visible [--from 40 --to 47]` checks rule 6: the person whose `speaker` is the
     story's `narrator` must be on screen (head and torso inside the frame, not hidden behind a solid mesh, not tiny).
     It lists every gap of 0.3 s or more with its shot ("off screen", "not in shot", "hidden by X", "tiny") and must
     end with `visibility check: 0 gaps`. Clones of the main character (`{ ...JUNE, name: 'june2' }`) count if they
     keep the narrator's `speaker`.
5. Before building, both checks must pass: `--check` with 0 hits and `--visible` with 0 gaps.
   Build: `tools/make.sh NN-slug` runs voice (only if missing; `--voice` redoes it) → report → audio → full check
   (stops if there are any hits) → render (about 6–7 min) → mux to `finished/NN Title.mp4` → verify, and writes
   `out/contact.jpg`. Look at the contact sheet.
6. Add the video to `finished/captions.md`, then commit.

To **redo** a video, edit its `scene.js` or `story.json` and run `tools/make.sh NN-slug` again (add `--voice` if the
words changed). Only one make.sh at a time; each one already uses the CPU fully.

Needs: node, Playwright's Chromium, ffmpeg with librubberband, and python3 with kokoro-onnx, faster-whisper,
numpy, soundfile and Pillow.

## scene.js API, in short

```js
export default function (S, L) {            // L = every engine export (THREE, box, block, person helpers, props …)
  S.palette = { top, mid, bot, sun: {color, i, dir}, hemi: {sky, ground, i}, fog: [color, near, far], exposure };
  S.cast('june', { age: 'kid'|'teen'|'adult'|'big'|'small', girl, skin, hair: {style, color, mustache, beard},
                   hat, hatColor, top: {type, color, shirt, stripe}, pants, shoes, speaker: 'june' });
  S.shot('first words of the shot', k => {   // a shot starts on that phrase and runs to the next shot
    k.palette(P); ground(k, '#86cf6e');      // ground() adds the backdrop town for outdoor shots
    const june = k.person('june', { x, z, face, floor });
    k.add(obj, { col: 'name' });             // col makes it a static collider; dyn: true for moving
    k.cam([{ t: 0..1, pos, look, fov }, …]); // or k.camFunc(t => ({pos, look, fov}))
    return t => { june.set(k.T, merge(pose.walk(k.T*6, .4), { face: { mouth: 'grin' } })); };
  });
  S.music([{ at: 0, mood: 'bouncy' }, { at: 'phrase', mood: 'sweet' }]);
  S.sfx('pop', 'phrase', { gain, at });
}
```

- `k.at('phrase')` is the shot-local time of a word. It only searches from just before the shot's first word; for
  earlier words use `S.timeOf(phrase, 0) - k.t0`. `k.dur` is the shot length. `k.T` is the absolute time (use it for
  cycles), and the `t` passed to the update function is shot-local.
- A hard cut inside a shot is two camera keys 0.02 s apart. It counts as a new shot for the 3–6 s rhythm.
- The `p.set(T, pose)` pose has `armL/armR {fwd, out ≥ 0, twist}`, `legL/legR`, `torso {lean, twist, side}`,
  `head {yaw, pitch, roll}`, `face {mouth, eyes, brows, look}`, `y`, `ground: false`, `floor`.
  Helpers: `pose.walk/run/wave/cheer/point/carry/armsOut/sit/float/shrug/scared/jumpHeight`, `merge(...)`, `walkPath`.
- Faces: mouth `smile grin o frown flat scream`, eyes `open happy wide closed squint`, brows `up down sad focus`.
  People blink and lip-sync to their own `speaker` lines automatically.
- `face` angle 0 looks toward +z (toward a camera at +z). Forward is `(sin face, cos face)`.
- Music moods: warm, party, sad, mystery, epic, spooky, magic, bouncy, tense, heroic, dreamy, adventure, sweet, creepy, comedy.
- SFX: pop, chime, chime2, crack, ice, whoosh, cluck, honk, choir, waves, bell, whisper, rumble, flap, aww, snore, knock,
  thunder, zap, splat, ding, schoolbell, coin, machine, clunk, freeze, sizzle, splash, step, swoosh, gasp, drumroll,
  tada, slide, slidedown, paper, door, heartbeat, wind. There is no `thud` or `magic`.

### Backdrop (the town and atmosphere around every outdoor set)

`ground()` calls `backdrop()` from kit.js: a ring of cheap low-detail houses (`lowHouse`), trees, clouds, far hills,
haze, fog and floating particles, starting a radius `r0` away from the set. Set `k.backdropOpts` (and optionally
`k.backdropStyle`) **before** `ground()`. Options are `houses, trees, clouds, haze, fogNear, fogFar, particles, r0, seed,
lit, litAt, hills: false`. Night sets light the windows. Push `r0` out when the set is big so nothing overlaps.
Indoor sets use `room()`, which adds dust motes (`roomAir`).

### Collision check

Each mesh with a collider is an oriented box. Pairs that overlap by more than 6 mm are reported as hits, except:
the same group; static against static; pairs passed to `k.allow(a, b)` (wildcards like `june.id + ':arm*'`); invisible
objects; and anything flagged `userData.fx = true` (particles, glows, text, falling confetti, and small held props that
follow a hand). Person limbs are named `name:head`, `name:armL` and so on, and animal joints `rig:joint`.

Common fixes: move people apart (0.9 m between two kids holding hands at arm's length); lower `fwd` or `out` on arms
near tables; give a person `floor:` when they stand on a raised floor; keep a lean small when someone stands close
in front; make decoration fx.

### Framing tips

- Every shot needs the main character in it. For a shot about something else (a bell, a can, a far-away turtle),
  put the main character in the foreground, 3/4 toward the camera with the head turned to the action, or use a
  short over-the-shoulder. Iterate with `--visible --from a --to b` and `--stills`.
- Wide establishing shots can't show a person from 50 m away. Keep the camera close enough that the main character
  is at least ~22 px tall, or mark them (like the "ME" label and arrow in 09).
- `node tools/spot.js '[[pos,look,fov],[pos,look,fov]]' 1.2 xmin,xmax,zmin,zmax` lists floor spots where a kid
  (head ~1.2 m) stays inside the frame for a camera moving between those keys. Use it to place the main character.

- The visible half-width at distance d is about `d · tan(fov/2) · 0.5625` (portrait). Check that the main character
  sits inside it for the whole shot, including after a cut.
- A camera behind a character shows the back of their head as a big hair block. Prefer front three-quarter views;
  use over-the-shoulder only when the thing they look at matters more.
- Keep faces out of the caption band (around 60–65% down the frame) when possible.

## v2 style (videos 21 on: avatar look)

The user asked for a better, Roblox-avatar-ish blocky look from 21 on, without changing 01–20. Put `"style": "v2"`
in `story.json`. That turns on `core.STYLE.v2`: avatar proportions (`DIMS2` in people.js), rounded boxes, softer
roughness, RoomEnvironment lighting and a faint grid on the ground. Older videos render exactly as before.

`engine/v2kit.js` has helpers for v2 scenes: `outdoor(k, P, {grass, r0, tile, bd})` (palette + ground + backdrop),
`ceiling(k, w, d, y, c)` (returns the mesh), `label(k, str, color, x, y, z, s, ry)` 3D pop-up words,
`pop(o, t, t0, t1)` scale them in and out, `fxAll(obj)`, `inHand(person, 'L'|'R', obj, dy)`, `handPos`, `catSpec`,
`bowExtra(color)` (a hair bow; girls get a bob or bun plus a bow so they read as girls), `tent`, `hay`.
Copy a recent scene (21–30) as a starting point.

## Videos and voices

| # | Title | Main character | Narrator voice | Other speaking voices | Length |
|---|-------|----------------|----------------|-----------------------|--------|
| 01 | The Egg | Milo (boy) | am_michael, pitch 1.06, speed 1.12 | friend: am_puck 1.14 · dragon: am_fenrir 0.86 | 74.4 s |
| 02 | The Gold Shadow | Nova (girl) | af_heart, 1.10, 1.10 | shadow: af_nicole 0.90 | 67.4 s |
| 03 | The Number | Leo (boy) | am_puck, 1.22, 1.10 | mayor: am_onyx 1.00 | 65.2 s |
| 04 | The Anchor | Ruby (girl) | af_bella, 1.12, 1.12 | — | 66.7 s |
| 05 | The Storm Kid | Theo (boy) | am_fenrir, 1.17, 1.10 | — | 65.0 s |
| 06 | The Red Door | Ivy (girl) | af_nicole, 1.10, 1.32 | ivy2 (door): af_nicole 1.07 | 81.7 s |
| 07 | Toast | Finn (teen boy) | bm_george, 1.16, 1.13 | — | 82.8 s |
| 08 | The Frozen Hour | Zoe (girl) | af_kore, 1.12, 1.10 | new kid: am_puck 1.20 | 65.9 s |
| 09 | The Turtle Town | Kai (boy) | am_michael:0.5+am_puck:0.5, 1.14, 1.10 | Gladys the turtle: af_aoede 0.80, speed 0.85 | 69.9 s |
| 10 | The Lost Things | June (girl) | af_sarah, 1.12, 1.06 | lost boy: am_puck 1.34 | 74.5 s |
| 11 | The Summer Snowman | Max (boy) | am_liam, 1.16, 1.0 | Frank the snowman: am_santa 1.3 | 52.7 s |
| 12 | The Sleepy Moon | Ada (girl) | af_sky, 1.10, 1.0 | moon: bf_isabella 0.86, speed 0.88 | 53.9 s |
| 13 | The Pet Rock | Sami (boy) | am_eric, 1.18, 1.0 | — | 52.3 s |
| 14 | The Walking Streets | Lily (girl) | bf_emma, 1.12, 1.0 | mailman: bm_lewis 1.0 | 54.6 s |
| 15 | The Early Echo | Eli (boy) | am_adam, 1.2, 1.0 | — | 52.8 s |
| 16 | The Pet Cloud | Mia (girl) | af_nova, 1.12, 1.0 | — | 56.7 s |
| 17 | The Exact Wish | Noah (boy) | am_echo, 1.2, 1.0 | — | 59.4 s |
| 18 | The Snail Mail | Rosa (girl) | bf_lily, 1.12, 1.0 | — | 56.0 s |
| 19 | The Floaty Sneeze | Omar (boy) | bm_daniel, 1.18, 1.0 | — | 58.2 s |
| 20 | The Glowing Bread | Bea (girl) | af_jessica, 1.12, 1.0 | — | 54.6 s |
| 21 | The Copy Cat | Luna (girl) | af_river, 1.12, 1.0 | — | 53.0 s |
| 22 | The Bouncy Town | Jay (boy) | am_puck, 1.2, 1.0 | — | 50.8 s |
| 23 | The Invisible Dog | Ben (boy) | bm_fable, 1.15, 1.0 | — | 56.5 s |
| 24 | The Giant Pumpkin | Nora (girl) | af_alloy, 1.12, 1.0 | — | 52.1 s |
| 25 | The Robot Babysitter | Kip (boy) | am_michael, 1.14, 1.0 | — | 55.7 s |
| 26 | The Treasure Map | Ella (girl) | bf_alice, 1.12, 1.0 | — | 52.9 s |
| 27 | The Snow Day Machine | Owen (boy) | am_fenrir, 1.17, 1.0 | — | 51.9 s |
| 28 | The Runaway Kite | Pia (girl) | af_aoede, 1.12, 1.0 | — | 51.2 s |
| 29 | The Talking Tree | Jonah (boy) | bm_george, 1.16, 1.0 | tree: am_onyx 0.9, speed 0.9 | 56.1 s |
| 30 | The Rainbow Slide | Zara (girl) | af_heart, 1.1, 1.0 | — | 52.1 s |

Pitch is a rubberband pitch-shift factor with tempo kept, and speed is Kokoro's speaking rate.
To keep a character sounding the same in a sequel, reuse their exact voice line from this table.

## Known gotchas

- The teen rig's raised arms reach only about 1.74 m, so a teen cannot hold things above their head.
- `can()` labels face -z. Rotate by `PI - .2` to show them to a camera at +z.
- `text3D` reads correctly from +z. Rotate by PI when the camera looks from -z.
- Persons parented to a scaled group (dioramas, a turtle's back) snap to the floor in world space, so pass `floor`
  in the parent's units.
- Kid dims: leg .46, torso .5, head .54. Small kid: leg .30, torso .40, head .48. Teen: leg .62, torso .6, head .55.
- `span(t, a, b, e)` does not clamp with a custom easing like `x => x`; use `x => clamp(x)`.
- Setting `position.y` on a `block()` mesh loses its `h/2` offset.
- `room(k, { window: [x, y] })` needs an array. Braids hair collides with the torso; use curly or bob.
- `quadruped()` returns a rig: `d.place(x, z, face); k.add(d.root); d.set(T, { wag, walk, pitch, yaw, ground, y })`. Scaling `d.root` works (17's giant dog).
- `long` hair collides with the torso (like braids). Room scenes show the sky over the walls: add a ceiling box at y≈4.1 (fx, cast: false) when the camera looks up.
- `verify.py` matches words with whisper, so numbers like "9000" may count as misses. That is fine.
- The collision check also tests a person against themselves (own arm against own torso): lower `fwd`, or drop `twist`.
- Don't reuse an option name for two meanings (in 28, `o.face` was both a face expression and a yaw, giving NaN rotations and invisible people).
- To lip-sync something that isn't a person (a talking tree), read `S.data.env.speakers[name][Math.floor(T * S.data.env.fps)]`.
- A sitting person on the ground needs `pose.sit()` with `ground: false, y: ~.38`, or the legs go into the ground.
