# Formas auxiliares reutilizadas por herói, monstros e cenário
import math
from eam import g_sphere, g_lathe, TAU


def smooth(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))) if b != a else (1.0 if x >= a else 0.0)
    return t * t * (3 - 2 * t)


def deform_sphere(fn, seg=18, rings=12):
    """esfera unitária deformada: fn(x, y, z) -> (x, y, z)."""
    V, F = g_sphere(seg, rings)
    return [fn(*v) for v in V], F


def ellipsoid(rx, ry, rz, seg=14, rings=10):
    V, F = g_sphere(seg, rings)
    return [(x * rx, y * ry, z * rz) for (x, y, z) in V], F


def dome(r, h, t_max=math.pi / 2, seg=16, steps=6, open_bottom=True):
    """calota: raio r, altura h (eixo z), do topo até o ângulo t_max."""
    prof = []
    for i in range(steps, -1, -1):
        t = t_max * i / steps
        prof.append((r * math.sin(t), h * math.cos(t)))
    prof[-1] = (0.0, h)
    return g_lathe(prof, seg, cap_top=False, cap_bot=not open_bottom)


def disk(r, th=0.03, seg=20, r_in=0.0):
    if r_in > 0:
        return g_lathe([(r_in, 0), (r, 0), (r, th), (r_in, th)], seg, cap_top=False, cap_bot=False)
    return g_lathe([(r, 0), (r, th)], seg)


def star2d(n=5, r1=1.0, r2=0.45):
    pts = []
    for k in range(n * 2):
        a = math.pi / 2 + k * math.pi / n
        r = r1 if k % 2 == 0 else r2
        pts.append((math.cos(a) * r, math.sin(a) * r))
    return list(reversed(pts))


def leaf2d(w=1.0, h=1.0, n=8):
    pts = []
    for i in range(n + 1):
        t = i / n
        pts.append((math.sin(t * math.pi) * w / 2, t * h))
    for i in range(n - 1, 0, -1):
        t = i / n
        pts.append((-math.sin(t * math.pi) * w / 2, t * h))
    return list(reversed(pts))


def arc_pts(cx, cz, r, a0, a1, n=8):
    return [(cx + math.cos(a0 + (a1 - a0) * i / n) * r, cz + math.sin(a0 + (a1 - a0) * i / n) * r) for i in range(n + 1)]


def lerp(a, b, t):
    return a + (b - a) * t


def bez(p0, p1, p2, n=6):
    out = []
    for i in range(n + 1):
        t = i / n
        out.append(tuple((1 - t) ** 2 * p0[k] + 2 * (1 - t) * t * p1[k] + t * t * p2[k] for k in range(3)))
    return out


def taper(n, r0, r1, pw=1.0):
    return [r0 + (r1 - r0) * (i / (n - 1)) ** pw for i in range(n)]
