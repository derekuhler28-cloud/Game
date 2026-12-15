#!/usr/bin/env python3
"""Two-pass loudness normalization of MP4 audio to -14 LUFS / -1.5 dBTP (TikTok/Reels target).
The video stream is copied as-is. Usage: python3 normalize.py out/*.mp4"""
import json, os, re, subprocess, sys

TARGET = 'I=-14:TP=-1.5:LRA=11'
for path in sys.argv[1:]:
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', f'loudnorm={TARGET}:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True)
    m = json.loads(re.findall(r'\{[^{}]*\}', r.stderr)[-1])
    # Gain to the target, then a transparent peak limiter so speech peaks stay under -1.5 dBTP.
    gain = -14.0 - float(m['input_i'])
    filt = f"volume={gain:.2f}dB,alimiter=limit=0.82:attack=2:release=80:level=disabled,aresample=44100"
    tmp = path + '.tmp.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-map', '0', '-c:v', 'copy', '-af', filt,
                    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', tmp], check=True)
    os.replace(tmp, path)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
    lufs = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)[-1]
    peak = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r.stderr)[-1]
    print(f"{os.path.basename(path)}: {m['input_i']} -> {lufs} LUFS, true peak {peak} dBFS")
