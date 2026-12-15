#!/usr/bin/env bash
# Installs Piper voices, npm packages, Whisper and OCR. Run from the folder that holds the Game checkout (e.g. /home/user).
set -e
mkdir -p /opt/piper
if [ ! -x /opt/piper/piper/piper ]; then curl -fsSL https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_linux_x86_64.tar.gz | tar xz -C /opt/piper; fi
for v in en-us-lessac-medium en-us-ryan-medium; do
  if [ ! -f /opt/piper/$v/$v.onnx ]; then mkdir -p /opt/piper/$v && curl -fsSL https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-$v.tar.gz | tar xz -C /opt/piper/$v; fi
done
if [ -d Game/claude-skills-videos ]; then (cd Game/claude-skills-videos && npm install --silent); fi
pip install -q faster-whisper pytesseract || true
apt-get install -y -q tesseract-ocr >/dev/null 2>&1 || true
