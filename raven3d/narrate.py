# rows may add a 7th column 'solo' to write that line to build/<day>_<id>.wav instead of mixing it in
# python3 narrate.py day01 [voice]   (vo.json rows: [id, start, end, caption, spoken text or null, voice override])  -> build/<day>_vo.wav (narration placed on the timeline) + <day>/vo_timed.json
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
day = sys.argv[1]; voice = sys.argv[2] if len(sys.argv) > 2 else "af_heart"
k = Kokoro("voices/kokoro-v1.0.onnx", "voices/voices-v1.0.bin")
segs = json.load(open(f"{day}/vo.json")); SR = 24000
def trim(a):  # cut leading/trailing silence
    idx = np.where(np.abs(a) > 0.01)[0]
    return a[max(0, idx[0] - 240): idx[-1] + 2400] if len(idx) else a
total = max(s[2] for s in segs) + 2
mix = np.zeros(int(total * SR), dtype=np.float32); out = []
for s in segs:
    sid, start, end, text = s[:4]; say = (s[4] if len(s) > 4 else None) or text; v = s[5] if len(s) > 5 else voice
    slot = end - start; speed = 1.1
    while True:
        a, sr = k.create(say, voice=v, speed=speed, lang="en-us"); a = trim(a)
        if len(a) / SR <= slot or speed >= 1.45: break
        speed = round(speed + 0.05, 2)
    dur = len(a) / SR
    if len(s) > 6 and s[6] == 'solo': sf.write(f"build/{day}_{sid}.wav", a, SR)  # kept out of the mix; audio.sh adds it with effects
    else: i = int(start * SR); mix[i:i + len(a)] += a
    out.append([sid, start, round(dur, 2), text]); print(f"{sid:8s} {dur:5.2f}s / slot {slot:4.1f}s  speed {speed}")
sf.write(f"build/{day}_vo.wav", mix, SR)
json.dump(out, open(f"{day}/vo_timed.json", "w"), indent=1)
