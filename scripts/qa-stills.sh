#!/usr/bin/env bash
# Render several frames of one composition from a single bundle and tile them into one sheet.
#   bash scripts/qa-stills.sh <CompositionId> <outdir> <frame> [frame...]
set -euo pipefail
cd "$(dirname "$0")/.."
ID="$1"; OUT="$2"; shift 2
mkdir -p "$OUT"
B=()
[ -x /opt/pw-browsers/chromium ] && B=(--browser-executable=/opt/pw-browsers/chromium)
if [ ! -d out/.bundle ] || [ -n "$(find src -newer out/.bundle/index.html -print -quit 2>/dev/null)" ]; then
  npx remotion bundle src/index.ts --out-dir out/.bundle --log=error >/dev/null
fi
ins=(); for f in "$@"; do
  npx remotion still out/.bundle "$ID" "$OUT/f$f.png" --frame="$f" "${B[@]}" --log=error >/dev/null
  ins+=(-i "$OUT/f$f.png")
done
n=$#; if [ $n -eq 1 ]; then cp "$OUT/f$1.png" "$OUT/sheet.png"; echo "$OUT/sheet.png"; exit 0; fi
ffmpeg -v error -y "${ins[@]}" -filter_complex "$(for i in $(seq 0 $((n-1))); do printf '[%d]' $i; done)hstack=$n,scale=$((n*360)):-1" "$OUT/sheet.png"
echo "$OUT/sheet.png"
