# Claude Skills: 10 tips as 3D short videos

Ten vertical (9:16) videos, all generated in code. A cute 3D Claude bot answers a person's
"Hey Claude, why can't you…?" questions about Claude Skills. Finished videos are in `out/`.
Post captions are in `CAPTIONS.md`.

Everything on screen is built with three.js in `scene.js`: the bot, the person, the props,
the stage and the camera moves. No images or 3D files are used. The voices are generated offline
with Piper TTS. The mouths lip-sync to the audio. The music is
synthesized in `build-audio.mjs`.

## Rebuild
```bash
npm install                      # three.js
# Piper binary + voices: github.com/rhasspy/piper releases (2023.11.14-2 binary, v0.0.2 voices)
node build-audio.mjs <piper>/piper <voices>/en-us-lessac-medium.onnx <voices>/en-us-ryan-medium.onnx
node render.mjs                  # all 10 → out/claude-skill-tip-NN.mp4 (needs ffmpeg + Playwright Chromium)
node render.mjs 3 --stills 2,6   # quick preview frames → out/stills/
```

To change the dialogue, edit `scripts.json`. Each tip has a `prop`, one of: folder, cards, tag, gears,
files, pencil, devices, terminal, blocks, shield. The optional `caption` field shows different
on-screen text from what is spoken.

## Using your own voice recordings
The bot speaks with a calm, warm, natural synthetic voice. Anthropic doesn't offer the Claude app's
voice-mode voices for download or through an API, so they can't be generated here. To use real
recordings for any line (yours, a voice actor's, or another TTS), save them as
`voices/v<tip>-l<line>.wav`, where line numbers start at 0 for the question. Then rerun
`build-audio.mjs` and `render.mjs`. For example, `voices/v3-l1.wav` replaces Claude's first answer in tip 3.
Silence at the start and end is trimmed automatically, and the timing, lip-sync and captions follow the new audio.
