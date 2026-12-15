#!/usr/bin/env bash
# Build audio, render and loudness-normalize the given tip ids: ./run-batch.sh 11 12 13
set -euo pipefail
cd "$(dirname "$0")"
[ $# -gt 0 ] || { echo "usage: $0 <ids...>"; exit 1; }
node build-audio.mjs "$@"
node render.mjs "$@" --jobs 3
python3 normalize.py $(for i in "$@"; do printf "out/claude-skill-tip-%02d.mp4 " "$i"; done)
