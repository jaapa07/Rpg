#!/bin/bash
# reconstrói modelos em paralelo: tools/blender/mk.sh nome...
cd "$(dirname "$0")/../.."; T=$(mktemp -d); i=0; declare -a G
for n in "$@"; do G[$((i%4))]+=" $n"; i=$((i+1)); done
F=""; for k in 0 1 2 3; do [ -n "${G[$k]}" ] || continue; python3 tools/blender/build.py ${G[$k]} --parte=$T/$k.json >$T/$k.log 2>&1 & F+="${F:+,}$T/$k.json"; done; wait
cat $T/*.log | grep -v "^Info\|^$" | cut -c1-600; python3 tools/blender/build.py --juntar=$F | tail -1
