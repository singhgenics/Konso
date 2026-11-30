#!/bin/bash
# pick take 1 of each hero still, then make the dependent stills; pace for the Flow WAF
cd "$(dirname "$0")"
for g in x s f p w d n; do
  ./run.sh ${g}1; [ -f raw/${g}1-1.jpg ] && cp -n raw/${g}1-1.jpg raw/${g}1.jpg; sleep 20
  ./run.sh ${g}2 ${g}3; sleep 20
done; echo ALL-DONE
