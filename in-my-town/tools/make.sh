#!/usr/bin/env bash
# Build one video end to end:  tools/make.sh 01-the-egg
#   1 voice (skipped if already made; pass --voice to redo)   2 shot report + sound cues
#   3 music/sfx/mix   4 collision check (must be zero)   5 render frames   6 mux -> finished/   7 verify
set -euo pipefail
cd "$(dirname "$0")/.."
slug="$1"; shift || true
V="videos/$slug"
if [[ ! -f "$V/out/words.json" || " $* " == *" --voice "* ]]; then python3 tools/tts.py "$V" ${FORCE:+--force}; fi
node tools/render.js "$slug" --report
python3 tools/audio.py "$V"
node tools/render.js "$slug" --check | tee "$V/out/check.log"
if ! grep -q ", 0 hits" "$V/out/check.log"; then echo "COLLISIONS FOUND - fix before rendering"; exit 1; fi
node tools/render.js "$slug" --video --workers "${WORKERS:-2}"
title=$(python3 -c "import json;print(json.load(open('$V/story.json'))['title'])")
mkdir -p finished
ffmpeg -y -loglevel error -i "$V/out/video.mp4" -i "$V/out/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "finished/${slug:0:2} ${title}.mp4"
python3 tools/verify.py "$V"
