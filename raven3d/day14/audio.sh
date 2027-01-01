#!/bin/bash
# Builds build/day14_audio.m4a: narration (build/day14_vo.wav) + the score from day14/music.py. Run from raven3d/.
set -e
python3 -I day14/music.py
ffmpeg -loglevel error -y -i build/day14_vo.wav -i build/day14_music.wav \
 -filter_complex "[1]lowpass=f=9500,volume=0.5[mus];[mus][0]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9:level=false,afade=t=out:st=107.0:d=1.2[a]" \
 -map "[a]" -ac 2 -ar 44100 -c:a aac -b:a 192k build/day14_audio.m4a
echo built build/day14_audio.m4a
