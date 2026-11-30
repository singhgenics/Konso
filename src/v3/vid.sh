#!/bin/bash
# usage: src/v3/vid.sh <id>   Veo Lite i2v from raw/<start>.jpg to raw/<end>.jpg, ~10 credits; prompts in vprompts.txt
set -u; cd "$(dirname "$0")"; export GFLOW_CLI_UPDATE_CHECK=0; PROJECT=$(cat PROJECT_ID)
IFS='|' read -r id s e prompt < <(grep "^$1|" vprompts.txt)
[ -f vraw/$id.mp4 ] && { echo "skip $id"; exit 0; }
gflow video i2v --initial-frame raw/$s.jpg --end-frame raw/$e.jpg "$prompt" --aspect 16:9 --model ${MODEL:-veo-lite} --project "$PROJECT" --out-file vraw/$id.mp4 --json > vraw/$id.json 2> vraw/$id.err
[ -f vraw/$id.mp4 ] && echo "video $id ok" || { echo "FAILED $id"; tail -c 600 vraw/$id.err; }
