#!/usr/bin/env python3
"""Transcreve a narração com Whisper local e salva os tempos por palavra.

Para cada audio/<id>.(m4a|mp3|wav|aac) gera audio/<id>.timings.json
no formato [{"word": "...", "start": 0.0, "end": 0.0}, ...].

Instalação (uma vez):  pip install faster-whisper
Uso:                   python3 scripts/transcribe.py [--model small]
"""
import argparse
import json
import pathlib

ap = argparse.ArgumentParser()
ap.add_argument("--model", default="small", help="tiny | base | small | medium | large-v3")
args = ap.parse_args()

root = pathlib.Path(__file__).resolve().parent.parent
audio_dir = root / "audio"
files = [p for p in sorted(audio_dir.iterdir()) if p.suffix.lower() in {".m4a", ".mp3", ".wav", ".aac"} and not p.stem.startswith("trilha")]
if not files:
    raise SystemExit("Nenhuma narração em audio/ (ex.: audio/01-postar-sem-estrategia.m4a)")

try:
    from faster_whisper import WhisperModel

    model = WhisperModel(args.model, device="auto", compute_type="int8")

    def words_of(path):
        segments, _ = model.transcribe(str(path), language="pt", word_timestamps=True, vad_filter=True)
        return [{"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)} for s in segments for w in s.words]
except ImportError:
    import whisper  # openai-whisper

    model = whisper.load_model(args.model)

    def words_of(path):
        r = model.transcribe(str(path), language="pt", word_timestamps=True)
        return [{"word": w["word"].strip(), "start": round(w["start"], 3), "end": round(w["end"], 3)} for s in r["segments"] for w in s["words"]]

for f in files:
    words = words_of(f)
    out = audio_dir / f"{f.stem}.timings.json"
    out.write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"ok {out.name}: {len(words)} palavras, {words[-1]['end'] if words else 0:.1f} s")
