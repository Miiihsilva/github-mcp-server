#!/usr/bin/env bash
# Confere cada arquivo de out/: 1080x1920, 30 fps, com áudio, 20–40 s.
cd "$(dirname "$0")/.."
for f in out/*.mp4 out/sem-trilha/*.mp4; do
  v=$(ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate -of csv=p=0 "$f" | sed "s/,*$//" | head -1)
  a=$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 "$f" | sed "s/,*$//" | head -1)
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f" | sed "s/,*$//" | head -1)
  ok=OK
  [[ "$v" == "h264,1080,1920,30/1" ]] || ok=FALHA
  [[ "$a" == "aac" ]] || ok=FALHA
  python3 -c "import sys; sys.exit(0 if 20<=float('$d')<=40 else 1)" || ok=FALHA
  printf "%-6s %-55s %s | audio=%s | %.1fs | %s\n" "$ok" "$f" "$v" "$a" "$d" "$(du -h "$f" | cut -f1)"
done
