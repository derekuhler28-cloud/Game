#!/usr/bin/env python3
"""Analyze a short-form video (Reel / TikTok / Short) and write a report.

Usage: python3 analyze.py <video> [--out DIR] [--model small.en] [--every 1.0]

Produces in DIR (default: <video name>-analysis/):
  report.md          metrics, hook, transcript with timestamps, on-screen text, cut list
  contact-sheet.jpg  one frame per --every seconds, timestamped
  cuts.jpg           first frame of every detected shot
  frames/            the individual frames
  report.json        everything in machine-readable form
"""
import argparse, json, os, re, subprocess, sys

def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)

def probe(path):
    r = run(['ffprobe', '-v', 'error', '-show_format', '-show_streams', '-of', 'json', path])
    d = json.loads(r.stdout)
    v = next((s for s in d['streams'] if s['codec_type'] == 'video'), {})
    a = next((s for s in d['streams'] if s['codec_type'] == 'audio'), None)
    num, den = (v.get('avg_frame_rate', '0/1').split('/') + ['1'])[:2]
    return {
        'duration': float(d['format'].get('duration', 0)),
        'width': v.get('width'), 'height': v.get('height'),
        'fps': round(float(num) / float(den), 2) if float(den) else None,
        'video_codec': v.get('codec_name'), 'audio_codec': a and a.get('codec_name'),
        'size_mb': round(int(d['format'].get('size', 0)) / 1e6, 2),
        'has_audio': a is not None,
    }

def scene_cuts(path, thresh):
    r = run(['ffmpeg', '-hide_banner', '-i', path, '-vf', f"select='gt(scene,{thresh})',showinfo", '-an', '-f', 'null', '-'])
    return [round(float(m), 2) for m in re.findall(r'pts_time:([\d.]+)', r.stderr)]

def loudness(path):
    r = run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128', '-f', 'null', '-'])
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)
    return float(m[-1]) if m else None

def grab(path, t, out):
    run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', path, '-frames:v', '1', '-vf', 'scale=540:-2', out])
    return out if os.path.exists(out) else None

def sheet(frames, labels, out, cols=6):
    if not frames: return None
    inputs, filt = [], []
    for i, (f, lab) in enumerate(zip(frames, labels)):
        inputs += ['-i', f]
        filt.append(f"[{i}]scale=270:-2,drawtext=text='{lab}':x=8:y=8:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6[f{i}]")
    n = len(frames)
    # xstack layout: x = col*270, y = row * first frame height
    layout = '|'.join(f"{(i % cols) * 270}_{'+'.join(['h0'] * (i // cols)) or '0'}" for i in range(n))
    filt.append(''.join(f'[f{i}]' for i in range(n)) + f'xstack=inputs={n}:layout={layout}:fill=black' if n > 1 else '[f0]null')
    r = run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filt), '-frames:v', '1', out])
    if r.returncode: print(r.stderr[-500:], file=sys.stderr)
    return out if os.path.exists(out) else None

def ocr(img):
    try:
        import pytesseract
        from PIL import Image
        txt = pytesseract.image_to_string(Image.open(img))
        return ' '.join(w for w in txt.split() if len(w) > 1 or w.isalnum())
    except Exception:
        return ''

def transcribe(path, model_name):
    from faster_whisper import WhisperModel
    m = WhisperModel(model_name, device='cpu', compute_type='int8')
    import numpy as np
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
    segs, info = m.transcribe(np.frombuffer(pcm, np.float32), word_timestamps=True, vad_filter=True)
    out = []
    for s in segs:
        out.append({'start': round(s.start, 2), 'end': round(s.end, 2), 'text': s.text.strip(),
                    'words': [{'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2)} for w in (s.words or [])]})
    return out, info.language

def fmt(t): return f"{int(t // 60)}:{t % 60:05.2f}"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video'); ap.add_argument('--out'); ap.add_argument('--model', default='small.en')
    ap.add_argument('--every', type=float, default=1.0); ap.add_argument('--scene', type=float, default=0.3)
    ap.add_argument('--no-transcript', action='store_true')
    a = ap.parse_args()
    out = a.out or os.path.splitext(os.path.basename(a.video))[0] + '-analysis'
    os.makedirs(os.path.join(out, 'frames'), exist_ok=True)

    meta = probe(a.video); dur = meta['duration']
    print(f"{a.video}: {dur:.1f}s {meta['width']}x{meta['height']} @ {meta['fps']}fps")
    cuts = scene_cuts(a.video, a.scene)
    shots = [0.0] + cuts
    shot_lens = [round(b - s, 2) for s, b in zip(shots, shots[1:] + [dur])]

    times = [round(i * a.every, 2) for i in range(int(dur / a.every) + 1) if i * a.every < dur - 0.05]
    frames = [grab(a.video, t, os.path.join(out, 'frames', f't{t:06.2f}.jpg')) for t in times]
    on_screen = []
    last = ''
    for t, f in zip(times, frames):
        txt = ocr(f) if f else ''
        if txt and txt != last: on_screen.append({'t': t, 'text': txt}); last = txt
    sheet([f for f in frames if f], [fmt(t).replace(':', '\\:') for t, f in zip(times, frames) if f], os.path.join(out, 'contact-sheet.jpg'))
    cut_frames = [grab(a.video, s + 0.05, os.path.join(out, 'frames', f'shot{i:02d}.jpg')) for i, s in enumerate(shots)]
    sheet([f for f in cut_frames if f], [f'shot {i+1} {fmt(s)}'.replace(':', '\\:') for i, s in enumerate(shots)], os.path.join(out, 'cuts.jpg'))

    lufs = loudness(a.video) if meta['has_audio'] else None
    transcript, lang = ([], None)
    if meta['has_audio'] and not a.no_transcript:
        print('transcribing…'); transcript, lang = transcribe(a.video, a.model)
    words = [w for s in transcript for w in s['words']]
    speech_time = sum(s['end'] - s['start'] for s in transcript)
    first_word = words[0]['s'] if words else None
    hook = ' '.join(w['w'] for w in words if w['s'] < 3.0)
    wpm = round(len(words) / speech_time * 60) if speech_time else None

    rep = {'file': a.video, **meta, 'loudness_lufs': lufs, 'language': lang,
           'cuts': cuts, 'shot_count': len(shots), 'avg_shot_len': round(sum(shot_lens) / len(shot_lens), 2),
           'cuts_per_min': round(len(cuts) / dur * 60, 1) if dur else 0,
           'first_word_at': first_word, 'hook_first_3s': hook, 'words': len(words), 'wpm': wpm,
           'speech_ratio': round(speech_time / dur, 2) if dur else 0,
           'transcript': transcript, 'on_screen_text': on_screen}
    json.dump(rep, open(os.path.join(out, 'report.json'), 'w'), indent=1)

    L = [f"# Video analysis: {os.path.basename(a.video)}", '',
         '| Metric | Value |', '|---|---|',
         f"| Length | {dur:.1f}s |", f"| Format | {meta['width']}×{meta['height']}, {meta['fps']} fps, {meta['size_mb']} MB |",
         f"| Aspect | {'vertical 9:16' if meta['height'] and meta['width'] and abs(meta['height']/meta['width'] - 16/9) < 0.05 else str(meta['width']) + ':' + str(meta['height'])} |",
         f"| Shots / cuts | {len(shots)} shots, {rep['cuts_per_min']} cuts/min, avg shot {rep['avg_shot_len']}s |",
         f"| Loudness | {lufs} LUFS (platforms normalize near -14) |" if lufs is not None else '| Loudness | no audio |',
         f"| First spoken word | {first_word}s |" if first_word is not None else '| First spoken word | no speech |',
         f"| Speech | {len(words)} words, {wpm} wpm, talking {int(rep['speech_ratio']*100)}% of the video |",
         '', f"**Hook (first 3s spoken):** {hook or '(none)'}", '',
         '![contact sheet](contact-sheet.jpg)', '', '## Transcript']
    L += [f"- `{fmt(s['start'])}–{fmt(s['end'])}` {s['text']}" for s in transcript] or ['(no speech detected)']
    L += ['', '## On-screen text (OCR, changes only)']
    L += [f"- `{fmt(o['t'])}` {o['text']}" for o in on_screen] or ['(none detected)']
    L += ['', '## Shots', '![cuts](cuts.jpg)', '']
    L += [f"- shot {i+1}: {fmt(s)} ({l}s)" for i, (s, l) in enumerate(zip(shots, shot_lens))]
    open(os.path.join(out, 'report.md'), 'w').write('\n'.join(L) + '\n')
    print('report ->', os.path.join(out, 'report.md'))

if __name__ == '__main__':
    main()
