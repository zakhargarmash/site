"""Небо и рама за Мудрым дубом утром, днём и вечером: тот же рисунок, перекрашенный по яркости, без звёзд.
Запуск: python3 tools/tod/oak_bg.py — пишет assets/oak-{bg,fr}-{morning,day,evening}-<hash>.webp и печатает таблицу для oak.js"""
import glob, hashlib, io, os, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets/')
SKY = {'morning': [(0, (70, 66, 104)), (18, (112, 112, 164)), (45, (236, 176, 150)), (80, (246, 206, 186)), (150, (255, 238, 224)), (255, (255, 250, 240))],
       'day': [(0, (70, 92, 118)), (18, (126, 176, 218)), (45, (176, 208, 232)), (80, (214, 230, 242)), (150, (248, 252, 255)), (255, (255, 255, 255))],
       'evening': [(0, (34, 20, 52)), (18, (86, 46, 98)), (45, (196, 88, 82)), (80, (240, 132, 92)), (150, (255, 190, 140)), (255, (255, 226, 190))]}
one = lambda n: Image.open(glob.glob(R + n)[0])
lum = lambda a: a[..., :3] @ np.array([.3, .59, .11])
ramp = lambda st, v: np.stack([np.interp(v, [s[0] for s in st], [s[1][k] for s in st]) for k in range(3)], -1)


def stars(m, lim):  # отдельные яркие точки, не связанные с ветками
    l, n = nd.label(m, np.ones((3, 3)))
    s = np.bincount(l.ravel())
    s[0] = 0
    return (s[l] > 0) & (s[l] < lim)


bg = np.array(one('oak-scene-*.webp').convert('RGB')).astype(float)
fr = np.array(one('oak-front-*.webp').convert('RGBA')).astype(float)
H, W = bg.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
skyb = (yy > H * .035) & (yy < H * .63) & (xx > W * .065) & (xx < W * .96)
L = lum(bg)
base = nd.median_filter(L[::4, ::4], 9).repeat(4, 0).repeat(4, 1)[:H, :W]
st = stars((L > base + 9) & skyb, 330)
st = nd.binary_dilation(st, iterations=7) & skyb & (np.abs(L - base) < 90)
st &= ~nd.binary_dilation((L > base + 9) & skyb & ~stars((L > base + 9) & skyb, 330), iterations=2)
L[st] = base[st]
moon = np.hypot(xx - W * .8, yy - H * .152) < W * .0415
out = {}
for n, sk in SKY.items():
    b = ramp(sk, L * (.75 + .55 * np.clip(yy / H / .55, 0, 1)))
    b[moon] = {'morning': (255, 226, 170), 'day': (255, 251, 226), 'evening': (255, 204, 128)}[n]
    f = fr.copy()
    fl, a = lum(fr), fr[..., 3]
    blue = fr[..., 2] > fr[..., 0] + 10
    c = ramp(sk, np.clip(fl * 1.15, 40, 255))
    dark = (np.clip(fl, 0, 60) / 60)[..., None]
    f[..., :3] = np.where(blue[..., None], c * dark + fr[..., :3] * (1 - dark), np.clip(fr[..., :3] * 1.5, 0, 255))
    inner = skyb & (yy < H * .5) & stars((a > 12) & skyb, 330)
    f[..., 3][nd.binary_dilation(inner, iterations=2)] = 0
    for k, im in (('bg', Image.fromarray(b.astype(np.uint8))), ('fr', Image.fromarray(f.astype(np.uint8), 'RGBA'))):
        q = io.BytesIO()
        im.save(q, 'WEBP', quality=80, method=6)
        name = f'oak-{k}-{n}-{hashlib.sha1(q.getvalue()).hexdigest()[:10]}.webp'
        for o in glob.glob(R + f'oak-{k}-{n}-*.webp'):
            os.remove(o)
        open(R + name, 'wb').write(q.getvalue())
        out.setdefault(n, []).append('/assets/' + name)
print(json.dumps(out))
