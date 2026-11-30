#!/bin/bash
# usage: src/v3/run.sh [id ...]  stills for the scroll film, nano2 (free), Flow project in PROJECT_ID; ref = earlier pick raw/<ref>.png
set -u; cd "$(dirname "$0")"; export GFLOW_CLI_UPDATE_CHECK=0
PROJECT=$(cat PROJECT_ID); want=" $* "
while IFS='|' read -r id asp ref subj; do
  [ -z "$id" ] && continue
  [ "$want" != "  " ] && [[ "$want" != *" $id "* ]] && continue
  ls raw/$id-1.* >/dev/null 2>&1 && { echo "skip $id"; continue; }
  prompt="$subj $(cat style.txt)"; d=$(mktemp -d)
  if [ -n "$ref" ]; then r=$(ls raw/$ref.png raw/$ref.jpg raw/$ref.jpeg 2>/dev/null | head -1); [ -z "$r" ] && { echo "need pick raw/$ref.png"; exit 2; }
    gflow image i2i "$prompt" --ref "$r" --project "$PROJECT" --model nano2 --aspect "$asp" -n 2 --out "$d" --json >"$d/log" 2>"$d/err"
  else gflow image t2i "$prompt" --project "$PROJECT" --model nano2 --aspect "$asp" -n 2 --out "$d" --json >"$d/log" 2>"$d/err"; fi
  i=0; for f in $(ls "$d"/*.png "$d"/*.jpg "$d"/*.jpeg "$d"/*.webp 2>/dev/null); do i=$((i+1)); cp "$f" "raw/$id-$i.${f##*.}"; done
  cp "$d/log" raw/$id.json; [ $i -gt 0 ] && echo "done $id ($i)" || { echo "FAILED $id"; tail -3 "$d/err"; }
done < stills.txt
