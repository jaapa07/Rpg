#!/usr/bin/env bash
# Gera index.html (arquivo único, 100% offline — abre direto no navegador ou no GitHub Pages)
# e dev.html (carrega src/ separado, para desenvolver).
set -euo pipefail
cd "$(dirname "$0")"
python3 - <<'PY'
import glob, os
tpl = open('src/index.template.html', encoding='utf-8').read()
srcs = sorted(glob.glob('src/[0-9][0-9]-*.js'))
three = open('vendor/three.min.js', encoding='utf-8').read()
inline = '<script>\n' + three + '\n</script>\n' + ''.join('<script>\n' + open(f, encoding='utf-8').read() + '\n</script>\n' for f in srcs)
open('index.html', 'w', encoding='utf-8').write(tpl.replace('<!--SCRIPTS-->', inline))
dev = '<script src="vendor/three.min.js"></script>\n' + ''.join(f'<script src="{f}"></script>\n' for f in srcs)
open('dev.html', 'w', encoding='utf-8').write(tpl.replace('<!--SCRIPTS-->', dev))
print('index.html', os.path.getsize('index.html') // 1024, 'KB')
PY
