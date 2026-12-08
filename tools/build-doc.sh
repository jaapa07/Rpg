#!/usr/bin/env bash
# Gera docs/referencias-e-design.md = referências (parte 1) + design do jogo (parte 2) + tabelas geradas dos dados.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p docs
{ cat tools/doc-part1.md tools/doc-part2.md; node tools/gen-tables.js; echo; } > docs/referencias-e-design.md
echo "docs/referencias-e-design.md $(wc -l < docs/referencias-e-design.md) linhas"
