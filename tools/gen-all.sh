#!/bin/zsh
# Runs all generators (fixed seeds) into /tmp/gen_*.txt
cd "$(dirname "$0")/.."
J=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
$J tools/prelude.js go.js tools/gen-ld.js -- 11 25000 kill 1 > /tmp/gen_kill_c.txt &
$J tools/prelude.js go.js tools/gen-ld.js -- 23 25000 live 1 > /tmp/gen_live_c.txt &
$J tools/prelude.js go.js tools/gen-ld.js -- 37 25000 kill 0 > /tmp/gen_kill_s.txt &
$J tools/prelude.js go.js tools/gen-ld.js -- 41 25000 live 0 > /tmp/gen_live_s.txt &
$J tools/prelude.js go.js tools/gen-tesuji.js -- 101 15000 capture > /tmp/gen_cap.txt &
$J tools/prelude.js go.js tools/gen-tesuji.js -- 202 15000 escape > /tmp/gen_esc.txt &
wait
wc -l /tmp/gen_*.txt
