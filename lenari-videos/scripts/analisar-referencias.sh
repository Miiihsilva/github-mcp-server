#!/usr/bin/env bash
# Estuda os vídeos de referência: folhas de contato (4 quadros/s) e detecção de cortes.
# Uso: bash scripts/analisar-referencias.sh   (coloque os vídeos em referencias/)
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p referencias/folhas
shopt -s nullglob
for v in referencias/*.{mp4,mov,MP4,MOV,webm}; do
  n=$(basename "${v%.*}")
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$v")
  # folha de contato: 4 quadros por segundo, 10 por linha
  ffmpeg -v error -y -i "$v" -vf "fps=4,scale=216:-1,tile=10x8" "referencias/folhas/${n}-%02d.jpg"
  # cortes (mudança de cena > 0.3)
  cuts=$(ffmpeg -hide_banner -i "$v" -vf "select='gt(scene,0.3)',showinfo" -f null - 2>&1 | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 | tr '\n' ' ')
  ncuts=$(echo "$cuts" | wc -w)
  media=$(python3 -c "print(round(float('$dur')/max(1,$ncuts+1),2))")
  echo "$n | duração ${dur%.*} s | $ncuts cortes | cena média ${media} s | cortes: $cuts" | tee -a referencias/cortes.txt
done
