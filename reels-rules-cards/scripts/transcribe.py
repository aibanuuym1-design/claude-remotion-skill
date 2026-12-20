#!/usr/bin/env python3
"""Word-level transcript for subtitles.

Usage:
  pip install faster-whisper
  python3 transcribe.py input.mp4 words.json [--lang kk|ru|en] [--model small|medium|large-v3]

Writes [{"text": "...", "start": 1.23, "end": 1.51}, ...] — one entry per word,
times in seconds. Always proof-read the result: Kazakh/Russian code-switching
and slang are where Whisper makes mistakes.
"""
import argparse, json, subprocess, sys

import numpy as np

p = argparse.ArgumentParser()
p.add_argument("src")
p.add_argument("out")
p.add_argument("--lang", default=None, help="kk, ru, en ... (auto if omitted)")
p.add_argument("--model", default="medium")
a = p.parse_args()

from faster_whisper import WhisperModel

model = WhisperModel(a.model, device="cpu", compute_type="int8")
# decode with ffmpeg (avoids PyAV version issues), 16 kHz mono float32
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", a.src, "-ac", "1", "-ar", "16000",
                      "-f", "f32le", "-"], check=True, capture_output=True).stdout
audio = np.frombuffer(pcm, dtype=np.float32)
segments, info = model.transcribe(audio, language=a.lang, word_timestamps=True,
                                  vad_filter=True, beam_size=5)
words = []
for seg in segments:
    for w in seg.words or []:
        t = w.word.strip()
        if t:
            words.append({"text": t, "start": round(w.start, 3), "end": round(w.end, 3)})
with open(a.out, "w", encoding="utf-8") as f:
    json.dump(words, f, ensure_ascii=False, indent=1)
print(f"{len(words)} words, language={info.language} ({info.language_probability:.2f}) -> {a.out}", file=sys.stderr)
