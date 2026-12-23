# Gera src/22-modeldata.js com todos os modelos 3D (herói, monstros, cenário)
# Uso: pip install bpy && python tools/blender/build.py [--blend saida.blend]
import sys, os, json, time, gzip, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, eam
from human import build_human
from organic import refine
from monstros import NOVOS
from alturas import ALTURA
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

def main():
    only = [a for a in sys.argv[1:] if not a.startswith('--')]
    builders = [('hero', build_human)]
    try:
        from monsters import all_monsters
        builders += [(n, NOVOS.get(n, f)) for n, f in all_monsters()]
    except ImportError:
        pass
    try:
        from props import all_props
        builders += all_props()
    except ImportError:
        pass
    from props2 import all_props2
    builders += all_props2()
    from kaykit import all_kaykit
    builders += all_kaykit()
    from bichos import todos_bichos
    builders += todos_bichos()
    out = {}
    if any(a.startswith('--juntar=') for a in sys.argv): builders = []
    for name, fn in builders:
        if only and name not in only: continue
        t = time.time()
        eam.clear_scene()
        m = fn()
        if name.startswith('mob_') and name not in NOVOS: refine(m)
        if name in NOVOS: m.altura = ALTURA[name]
        m.build_blender()
        out[name] = m.export()
        nv = sum(p['n'] for p in out[name]['parts'].values())
        print(f'{name:14s} {nv:6d} vértices  {len(m.anims)} animações  {time.time() - t:.1f}s', flush=True)
        if '--blend' in sys.argv:
            bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'tools', 'blender', 'out', name + '.blend'))
    path = os.path.join(ROOT, 'src', '22-modeldata.js')
    if '--parte=' in ' '.join(sys.argv):      # vários processos ao mesmo tempo: cada um grava um pedaço, --juntar une tudo
        json.dump(out, open([a[8:] for a in sys.argv if a.startswith('--parte=')][0], 'w')); return
    for a in sys.argv:
        if a.startswith('--juntar='):
            only = True; out = {}
            for f in a[9:].split(','): out.update(json.load(open(f)))
    if only and os.path.exists(path):
        old = json.loads(gzip.decompress(base64.b64decode(open(path, encoding='utf-8').read().split("'")[1])))
        old.update(out); out = old
    raw = json.dumps(out, separators=(',', ':')).encode('utf-8')
    gz = base64.b64encode(gzip.compress(raw, 9, mtime=0)).decode('ascii')
    js = '// Gerado por tools/blender/build.py (Blender + bpy) — não editar à mão. JSON compactado (gzip + base64).\nconst MODEL_GZ = \'' + gz + '\';\n'
    open(path, 'w', encoding='utf-8').write(js)
    print('src/22-modeldata.js', len(js) // 1024, 'KB')

main()
