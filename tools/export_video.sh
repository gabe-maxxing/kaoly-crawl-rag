#!/bin/sh
# From the repository root: sh tools/export_video.sh en-fr (or en, fr).
# Encode the existing single 30-second loop as a silent, 25 fps H.264 video.
set -eu
case ${1:-} in
  en) language=EN ;;
  fr) language=FR ;;
  en-fr) language=EN-FR ;;
  *) echo "Usage: sh tools/export_video.sh en|fr|en-fr" >&2; exit 2 ;;
esac
assets=$(CDPATH= cd -- "$(dirname -- "$0")/../site/assets" && pwd)
base="$assets/Kaoly-RAG-$language"
output="$base.part.mp4"
trap 'rm -f -- "$output"' EXIT
ffmpeg -hide_banner -loglevel error -nostdin -y -ignore_loop 1 -i "$base.gif" \
  -map 0:v:0 -an -map_metadata -1 \
  -vf "format=rgb24,pad=iw:ceil(ih/2)*2:0:0:white,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1,fps=25" \
  -c:v libx264 -profile:v high -level:v 3.2 -preset medium -crf 15 -tune animation \
  -threads 3 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -t 30 -movflags +faststart "$output"
mv -- "$output" "$base.mp4"
