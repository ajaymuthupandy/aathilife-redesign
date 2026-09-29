#!/usr/bin/env bash
# Usage: bash benchmark/hero/run-suite.sh <label> <url>   (run from the repo root)
# Lighthouse 12.8.2 (default simulated throttling) mobile x3 + desktop x2, then hero visibility timings.
set -u
label=$1; url=$2; out=benchmark/hero
LH=~/AppData/Local/npm-cache/_npx/8003d8991b0d346b/node_modules/lighthouse/cli/index.js
export CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe"
lh() { node $LH "$url" --only-categories=performance --output=json --chrome-flags="--headless=new" --quiet "$@" 2>/dev/null; }
lh --output-path=$out/$label-mobile-1.json --save-assets
for i in 2 3; do lh --output-path=$out/$label-mobile-$i.json; done
for i in 1 2; do lh --preset=desktop --output-path=$out/$label-desktop-$i.json; done
node $out/hero-visibility.cjs "$url" 3 mobile > $out/$label-visibility-mobile.json
node $out/hero-visibility.cjs "$url" 3 desktop > $out/$label-visibility-desktop.json
node $out/hero-visibility.cjs "$url" 1 mobile --no-js > $out/$label-nojs.json
node $out/lh-table.cjs $out/$label-mobile-{1,2,3}.json $out/$label-desktop-{1,2}.json
node $out/summarize.cjs $out/$label-visibility-mobile.json $out/$label-visibility-desktop.json
cat $out/$label-nojs.json
