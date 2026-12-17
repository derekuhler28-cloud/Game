# Raven's Glow-Up (3D, 30-day series)

A 3D animated TikTok/Reels series made entirely in code (three.js), with a natural AI narrator voice (Kokoro TTS, voice `af_heart`) and an ffmpeg soundtrack. Raven is a goth girl who completely let herself go. Her boyfriend Damien dumped her for Ashley, the popular girl. Every day viewers vote between **2 options** (A or B) in the comments on what she fixes next, and over 30 days she glows up.

## Cast
| Character | Look |
| --- | --- |
| **Raven** | greasy chopped bangs, dandruff, raccoon eyeliner, bloodshot eyes, pimples, yellow teeth with a gap, stained hoodie, flies, stink lines |
| **Ashley** | the popular girl: long blonde hair, pink top, makeup, now dating Damien |
| **Tyler** | quarterback in a letterman jacket |
| **Bri** | dance captain, hair in a bun |
| **Damien** | Raven's ex: emo swoop hair, leather jacket |

## How Raven improves over the series (settings in `lib/cast.js`)
`makeRaven({ grease, smear, pimples, teeth, dirt, stains, bags })`: each is 1 on Day 1 and goes to 0 as the matching vote wins (for example, teeth wins → `teeth: 0` gives white teeth with no gap). Flies and stink lines are toggled per scene.

## Rough 30-day arc (votes steer it)
- **Days 1–7, basic human maintenance:** shower, teeth, hair, room, laundry, sleep, water
- **Days 8–14, rebuild:** skincare, first walk outside, haircut, gym, cooking. Twist: she runs into Damien + Ashley
- **Days 15–21, goth but iconic:** real eyeliner, new fit, nails, meets a goth friend group
- **Days 22–29, main character:** confidence, starts a band, a setback day, bounces back
- **Day 30, finale:** full reveal at school. Damien texts "u look different 👀" and she leaves him on read

## Making a video
```bash
npm install                                  # three.js
pip install kokoro-onnx soundfile            # narrator
# voice model files go in voices/ (not committed): kokoro-v1.0.onnx + voices-v1.0.bin from
# github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0)
python3 narrate.py day01 af_heart            # day01/vo.json -> build/day01_vo.wav + day01/vo_timed.json
bash day01/audio.sh                          # narration + music + SFX -> build/day01_audio.m4a
node check.js day01                          # scans the whole video for bodies clipping through each other / the set
node render.js day01 build/part1.mp4 --from 0 --to 38    # render (two halves in parallel)
node render.js day01 build/part2.mp4 --from 38 --to 75
```
Narrator options (samples in `voice-samples/`): `af_heart` (default), `af_bella`, `am_puck`, `am_michael`, `bf_emma` (British).
Each line in `vo.json` is `[id, start, end, caption text, optional spoken text]`, and `narrate.py` speeds up a line if it doesn't fit its slot.
