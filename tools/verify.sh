#!/bin/zsh
cd "$(dirname "$0")/.."
/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc tools/prelude.js go.js problems.js problems2.js tools/verify.js -- "$@"
