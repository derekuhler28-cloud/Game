#!/usr/bin/env python3
"""Check a finished video.
  * length over 61 s, 1080x1920, 30 fps, H.264 + AAC
  * no black / empty frames (ffmpeg blackdetect) and no frozen stretches
  * every word is clear over the music: faster-whisper transcribes the FINAL mix,
    and the transcript is compared word by word with the script (word error rate)
  * a contact sheet of real frames is written for a human (or Claude) to look at
Usage: python3 tools/verify.py videos/01-the-egg
"""
import json, os, re, subprocess, sys, difflib
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def probe(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,codec_type:format=duration', '-of', 'json', f], capture_output=True, text=True)
    return json.loads(r.stdout)


def norm(w): return re.sub(r'[^a-z0-9]', '', w.lower())


NUM = {'0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '11': 'eleven', '12': 'twelve', '13': 'thirteen', '18': 'eighteen', '60': 'sixty', '100': 'hundred', '200': 'two hundred', '400': 'four hundred'}


def main():
    vdir = os.path.abspath(sys.argv[1]); slug = os.path.basename(vdir)
    story = json.load(open(os.path.join(vdir, 'story.json')))
    name = f"{slug[:2]} {story['title']}.mp4"
    f = os.path.join(ROOT, 'finished', name)
    rep = {'file': f}
    p = probe(f)
    dur = float(p['format']['duration'])
    v = [s for s in p['streams'] if s['codec_type'] == 'video'][0]
    a = [s for s in p['streams'] if s['codec_type'] == 'audio']
    rep['duration'] = round(dur, 2)
    rep['format_ok'] = v['width'] == 1080 and v['height'] == 1920 and v['r_frame_rate'] == '30/1' and v['codec_name'] == 'h264' and a and a[0]['codec_name'] == 'aac'
    rep['long_enough'] = dur > 61
    # black frames
    r = subprocess.run(['ffmpeg', '-i', f, '-vf', 'blackdetect=d=0.05:pix_th=0.06', '-an', '-f', 'null', '-'], capture_output=True, text=True)
    rep['black_segments'] = len(re.findall(r'black_start', r.stderr))
    # frozen video (same picture > 2.5 s)
    r = subprocess.run(['ffmpeg', '-i', f, '-vf', 'freezedetect=n=0.0005:d=2.5', '-an', '-f', 'null', '-'], capture_output=True, text=True)
    rep['frozen_segments'] = len(re.findall(r'freeze_start', r.stderr))
    # speech clarity over music
    wav = os.path.join(vdir, 'out', 'final16k.wav')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', '16000', wav], check=True)
    import soundfile as sf
    from faster_whisper import WhisperModel
    audio, _ = sf.read(wav, dtype='float32')
    m = WhisperModel('small.en', device='cpu', compute_type='int8')
    segs, _ = m.transcribe(audio, language='en', beam_size=5, vad_filter=False)
    hyp = ' '.join(s.text for s in segs)
    os.remove(wav)
    ref_words = [norm(w) for l in story['lines'] if 'text' in l for w in l['text'].split()]
    hyp_words = []
    for w in hyp.split():
        w2 = w.replace(',', '').strip('.?!').lower()
        hyp_words += NUM.get(w2, norm(w)).split() if norm(w) else []
    sm = difflib.SequenceMatcher(a=ref_words, b=hyp_words, autojunk=False)
    matched = sum(b.size for b in sm.get_matching_blocks())
    rep['words_recognised'] = f'{matched}/{len(ref_words)} ({100 * matched / len(ref_words):.1f}%)'
    rep['transcript'] = hyp.strip()
    # contact sheet of real frames, 12 evenly spaced
    sheet = os.path.join(vdir, 'out', 'contact.jpg')
    n = 12
    sel = '+'.join(f'eq(n\\,{int((i + .5) * dur * 30 / n)})' for i in range(n))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-vf', f"select='{sel}',scale=270:480,tile=6x2", '-frames:v', '1', '-vsync', 'vfr', sheet])
    rep['contact_sheet'] = sheet
    json.dump(rep, open(os.path.join(vdir, 'out', 'verify.json'), 'w'), indent=1)
    for k, v in rep.items():
        if k != 'transcript': print(f'{k}: {v}')


if __name__ == '__main__':
    main()
