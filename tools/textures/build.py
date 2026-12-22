#!/usr/bin/env python3
"""Gera src/00-texturas.js: texturas fotográficas CC0 (Poly Haven) + folhagens desenhadas aqui.
Uso: python3 tools/textures/build.py <pasta com NOME_c.jpg e NOME_n.jpg em 1K>"""
import sys, os, io, base64, math, random
from PIL import Image, ImageDraw, ImageFilter
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'src', '00-texturas.js')
# ordem = índice da camada no jogo (ver TEX em 33-realista.js)
LAYERS = ['sparse_grass', 'stony_dirt_path', 'rock_face_03', 'sand_01', 'snow_02', 'cobblestone_floor_08',
          'forest_leaves_03', 'rock_tile_floor', 'pine_bark', 'brown_planks_03', 'roof_09', 'plastered_wall']
def b64(im, q):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
S = 1024; rnd = random.Random(7)
def canvas(): return Image.new('RGBA', (S, S), (0, 0, 0, 0))
def leaf(d, x, y, a, L, w, lum, hue):
    """folha em forma de lente: metade clara, metade escura e nervura"""
    ca, sa = math.cos(a), math.sin(a); n = 9
    def P(t, k): 
        r = math.sin(math.pi * t ** 0.8) * w * k; return (x + ca * L * t - sa * r, y + sa * L * t + ca * r)
    top = [P(i / n, 1) for i in range(n + 1)]; bot = [P(i / n, -1) for i in range(n + 1)]; mid = [P(i / n, 0) for i in range(n + 1)]
    c = lambda v: (max(0, min(255, int(v))), 0, hue, 255)
    d.polygon(top + mid[::-1], fill=c(lum * 1.1)); d.polygon(bot + mid[::-1], fill=c(lum * 0.82)); d.line(mid, fill=c(lum * 1.32), width=3)
def broad():
    im = canvas(); d = ImageDraw.Draw(im); c = S / 2
    tw = [(rnd.uniform(0, 6.28), rnd.uniform(0.45, 0.8)) for _ in range(13)]
    for a, l in tw: d.line([(c, c), (c + math.cos(a) * l * c, c + math.sin(a) * l * c)], fill=(60, 0, 40, 255), width=7)
    N = 330
    for i in range(N):
        a, l = rnd.choice(tw); k = rnd.uniform(0.1, 1); r = k * l * c
        x, y = c + math.cos(a) * r + rnd.gauss(0, 34), c + math.sin(a) * r + rnd.gauss(0, 34)
        lum = 78 + 115 * (i / N) + rnd.uniform(-20, 20)
        ang = a + rnd.choice([-1, 1]) * rnd.uniform(0.2, 1.3); L = rnd.uniform(66, 108)
        if math.hypot(x + math.cos(ang) * L - c, y + math.sin(ang) * L - c) > c - 6: continue
        leaf(d, x, y, ang, L, L * 0.24, lum, rnd.randint(60, 200))
    return im
def pine():
    im = canvas(); d = ImageDraw.Draw(im); c = S / 2
    def twig(x, y, a, L, dep):
        ex, ey = x + math.cos(a) * L, y + math.sin(a) * L
        for i in range(int(L / 4)):
            t = i / (L / 4); px, py = x + (ex - x) * t, y + (ey - y) * t; nl = 52 * (1 - 0.55 * t)
            for s in (-1, 1):
                aa = a + s * rnd.uniform(0.6, 1.0); v = int(rnd.uniform(90, 205))
                d.line([(px, py), (px + math.cos(aa) * nl, py + math.sin(aa) * nl)], fill=(v, 0, rnd.randint(70, 180), 255), width=4)
        d.line([(x, y), (ex, ey)], fill=(70, 0, 30, 255), width=int(5 + dep * 4))
    for i in range(11):
        t = 0.05 + i * 0.075; L = 400 * (1 - t) + 50
        for s in (-1, 1): twig(c, S - 20 - t * (S - 90), -math.pi / 2 + s * 0.95, L * 0.95, 0)
    twig(c, S - 10, -math.pi / 2, S - 90, 1)
    return im
def palm():
    im = canvas(); d = ImageDraw.Draw(im); c = S / 2
    for i in range(74):
        t = i / 74; y = S - 30 - t * (S - 90); L = 60 + 400 * math.sin(math.pi * (0.12 + 0.86 * t)) ** 0.8
        for s in (-1, 1):
            if rnd.random() < 0.05: continue
            leaf(d, c, y, -math.pi / 2 + s * (1.05 - 0.45 * t) + rnd.uniform(-.05, .05), min(L, 440), 13, rnd.uniform(105, 185), rnd.randint(70, 170))
    d.line([(c, S), (c, 60)], fill=(205, 0, 60, 255), width=12)
    return im
def grass():
    im = canvas(); d = ImageDraw.Draw(im)
    for i in range(58):
        k = i / 58; x = rnd.uniform(110, S - 110); h = rnd.uniform(0.45, 0.97) * S * (1 - 0.35 * abs(x / S - .5) * 2); b = rnd.uniform(-1, 1) * 230; w = rnd.uniform(7, 13); n = 9
        lum = 90 + 90 * k + rnd.uniform(-20, 20); hue = rnd.randint(50, 210); L = []; R = []
        for j in range(n + 1):
            t = j / n; cx = x + b * t * t; y = S - h * t; ww = w * (1 - t ** 1.7); L.append((cx - ww, y)); R.append((cx + ww, y))
        for j in range(n):
            v = int(max(0, min(255, lum * (0.38 + 0.85 * j / n)))); d.polygon([L[j], L[j + 1], R[j + 1], R[j]], fill=(v, 0, hue, 255))
    return im
def pack(im):
    """R = luminância, G = recorte (alfa), B = variação de tom (sem canal alfa, para não criar borda preta)"""
    im = im.resize((512, 512), Image.LANCZOS); a = im.getchannel('A')
    # espalha a cor para fora do recorte
    fill = im.copy()
    for r in (2, 4, 8, 16, 32):
        bl = im.filter(ImageFilter.GaussianBlur(r)); ba = bl.getchannel('A')
        px = Image.merge('RGB', bl.split()[:3]); fill_bg = Image.composite(Image.merge('RGB', fill.split()[:3]), px, fill.getchannel('A').point(lambda v: 255 if v > 127 else 0))
        fill = Image.merge('RGBA', (*fill_bg.split(), Image.composite(Image.new('L', a.size, 255), fill.getchannel('A'), ba.point(lambda v: 255 if v > 40 else 0))))
    f = fill.split(); return Image.merge('RGB', (f[0], a, f[2]))
atlas = Image.new('RGB', (1024, 1024))
for i, fn in enumerate((broad, pine, palm, grass)): atlas.paste(pack(fn()), ((i % 2) * 512, (i // 2) * 512))
atlas.save('/tmp/folhas.png')
cs, ns = [], []
for n in LAYERS:
    cs.append(b64(Image.open(f'{SRC}/{n}_c.jpg').convert('RGB').resize((512, 512), Image.LANCZOS), 62))
    ns.append(b64(Image.open(f'{SRC}/{n}_n.jpg').convert('RGB').resize((512, 512), Image.LANCZOS), 58))
js = '// Gerado por tools/textures/build.py — texturas CC0 do Poly Haven (polyhaven.com) e folhagens próprias.\n'
js += 'const TEX_DATA = {\n c: [' + ',\n'.join(f"'{x}'" for x in cs) + '],\n n: [' + ',\n'.join(f"'{x}'" for x in ns) + "],\n folhas: '" + b64(atlas, 80) + "',\n};\n"
open(OUT, 'w').write(js); print(len(js) // 1024, 'KB', 'folhas', len(b64(atlas, 80)) // 1024, [len(x) // 1024 for x in cs], [len(x) // 1024 for x in ns])
