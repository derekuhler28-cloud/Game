# Video analyzer for short-form videos

```bash
pip install faster-whisper pytesseract && apt-get install -y tesseract-ocr
python3 analyze.py my-reel.mp4            # → my-reel-analysis/report.md
```

The report covers:
- **Format:** length, resolution, aspect ratio, frame rate and file size
- **Pacing:** detected cuts, shots per minute and average shot length, plus a contact sheet of the first frame of each shot
- **Audio:** loudness in LUFS (platforms normalize to about -14) and when the first word is spoken
- **Speech:** a timestamped Whisper transcript, words per minute, the share of the video with talking, and the hook (what's said in the first 3 seconds)
- **On-screen text:** OCR of captions and overlays, sampled once a second
- **Visuals:** `contact-sheet.jpg`, one timestamped frame per second, which Claude can look at directly

Options: `--every 0.5` samples frames more often, `--model medium.en` gives a more accurate
transcript but runs slower, `--scene 0.2` makes cut detection more sensitive, and `--no-transcript` skips the audio.

The Whisper model downloads from Hugging Face on first run.
