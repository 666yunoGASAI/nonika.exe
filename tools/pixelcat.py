"""Draw nonika's pink pixel cat, frame by frame, into one sprite strip.

Every frame is GW x GH pixels. Parts are drawn back to front; each part gets
its own 1px outline so overlapping parts stay readable. Output:
  out/cat.png      the strip (frames left to right, see FRAMES)
  out/preview.png  scaled-up preview for checking by eye
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

GW, GH = 48, 40
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pixelcat-out')
os.makedirs(OUT, exist_ok=True)

PAL = {
    0: (0, 0, 0, 0),
    'O': (61, 33, 150, 255),     # outline (deep NSO purple)
    'P': (255, 174, 216, 255),   # body pink
    'D': (242, 127, 191, 255),   # shade
    'L': (255, 227, 241, 255),   # light (belly, paws, muzzle)
    'I': (255, 120, 178, 255),   # inner ear
    'E': (42, 15, 61, 255),      # eyes
    'W': (255, 255, 255, 255),   # shine
    'B': (255, 111, 174, 255),   # blush
    'N': (255, 79, 147, 255),    # nose / tongue
    'T': (127, 208, 255, 255),   # tears
    'C': (185, 166, 232, 255),   # nightcap lavender
    'c': (150, 128, 214, 255),   # nightcap shade
    'F': (127, 208, 255, 255),   # fish
    'f': (90, 170, 230, 255),    # fish shade
    'R': (255, 255, 255, 255),   # fang / cap trim
}


class Frame:
    def __init__(self):
        self.c = np.full((GH, GW), 0, dtype=object)

    # ── parts ───────────────────────────────────────────────
    def part(self, draw_fn, fill='P', shade=True, belly=None, outline=True):
        im = Image.new('L', (GW, GH), 0)
        d = ImageDraw.Draw(im)
        draw_fn(d)
        m = np.array(im) > 0
        if outline:
            ring = np.zeros_like(m)
            ring[1:, :] |= m[:-1, :]
            ring[:-1, :] |= m[1:, :]
            ring[:, 1:] |= m[:, :-1]
            ring[:, :-1] |= m[:, 1:]
            ring &= ~m
            self.c[ring] = 'O'
        self.c[m] = fill
        if shade:
            below = np.zeros_like(m)
            below[:-2, :] = m[2:, :]
            self.c[m & ~below] = 'D'
        if belly is not None:
            bm = Image.new('L', (GW, GH), 0)
            belly(ImageDraw.Draw(bm))
            b = (np.array(bm) > 0) & m
            self.c[b] = 'L'
        return m

    def px(self, pts, col):
        for x, y in pts:
            if 0 <= x < GW and 0 <= y < GH:
                self.c[y, x] = col

    def rgba(self):
        a = np.zeros((GH, GW, 4), dtype=np.uint8)
        for y in range(GH):
            for x in range(GW):
                a[y, x] = PAL[self.c[y, x]]
        return Image.fromarray(a, 'RGBA')


def blob(points, r):
    """thick curve through points (for tails / limbs)"""
    def f(d):
        for (x0, y0), (x1, y1) in zip(points, points[1:]):
            n = max(1, int(max(abs(x1 - x0), abs(y1 - y0)) * 2))
            for i in range(n + 1):
                t = i / n
                x = x0 + (x1 - x0) * t
                y = y0 + (y1 - y0) * t
                d.ellipse([round(x - r), round(y - r), round(x + r), round(y + r)], fill=255)
    return f


def ell(box):
    return lambda d: d.ellipse(box, fill=255)


def rect(box):
    return lambda d: d.rectangle(box, fill=255)


# ── head (front facing) ─────────────────────────────────────
def head(f, cx, cy, face='open', ears='up', squash=0):
    top = cy - 8 + squash
    if ears == 'up':
        L = [(cx - 9, cy - 2), (cx - 8, top - 6), (cx - 2, top + 1)]
        R = [(cx + 9, cy - 2), (cx + 8, top - 6), (cx + 2, top + 1)]
        Li = [(cx - 7, top + 1), (cx - 7, top - 3), (cx - 4, top + 1)]
        Ri = [(cx + 7, top + 1), (cx + 7, top - 3), (cx + 4, top + 1)]
    elif ears == 'flat':  # pressed back / sideways
        L = [(cx - 6, top + 1), (cx - 14, top + 2), (cx - 8, top + 6)]
        R = [(cx + 6, top + 1), (cx + 14, top + 2), (cx + 8, top + 6)]
        Li = Ri = None
    else:  # 'droop' (sleepy)
        L = [(cx - 9, cy - 1), (cx - 10, top - 3), (cx - 3, top + 1)]
        R = [(cx + 9, cy - 1), (cx + 10, top - 3), (cx + 3, top + 1)]
        Li = [(cx - 8, top + 1), (cx - 8, top - 1), (cx - 5, top + 1)]
        Ri = [(cx + 8, top + 1), (cx + 8, top - 1), (cx + 5, top + 1)]
    f.part(lambda d: d.polygon(L, fill=255), shade=False)
    f.part(lambda d: d.polygon(R, fill=255), shade=False)
    f.part(ell([cx - 10, top, cx + 10, cy + 7]),
           belly=ell([cx - 5, cy + 1, cx + 5, cy + 7]))
    if Li:
        f.px([(x, y) for x in range(GW) for y in range(GH)
              if _in_tri((x, y), Li) and f.c[y, x] == 'P'], 'I')
        f.px([(x, y) for x in range(GW) for y in range(GH)
              if _in_tri((x, y), Ri) and f.c[y, x] == 'P'], 'I')
    face_px(f, cx, cy, face)


def _in_tri(p, t):
    (x, y), (a, b, c) = p, t
    def s(p1, p2, p3):
        return (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1])
    d1, d2, d3 = s((x, y), a, b), s((x, y), b, c), s((x, y), c, a)
    neg = d1 < 0 or d2 < 0 or d3 < 0
    pos = d1 > 0 or d2 > 0 or d3 > 0
    return not (neg and pos)


def face_px(f, cx, cy, face):
    lx, rx = cx - 5, cx + 4  # left edge of each 2px-wide eye
    if face in ('open', 'wide'):
        for ex in (lx, rx):
            f.px([(ex, cy - 1), (ex + 1, cy - 1), (ex, cy), (ex + 1, cy), (ex, cy + 1), (ex + 1, cy + 1)], 'E')
            f.px([(ex, cy - 1)], 'W')
    elif face == 'blink':
        f.px([(lx - 1, cy + 1), (lx, cy + 1), (lx + 1, cy + 1), (rx, cy + 1), (rx + 1, cy + 1), (rx + 2, cy + 1)], 'E')
    elif face == 'happy':  # ^ ^
        for ex in (lx, rx):
            f.px([(ex - 1, cy + 1), (ex, cy), (ex + 1, cy), (ex + 2, cy + 1)], 'E')
    elif face == 'sleep':  # ‿ ‿
        for ex in (lx, rx):
            f.px([(ex - 1, cy), (ex, cy + 1), (ex + 1, cy + 1), (ex + 2, cy)], 'E')
    elif face == 'distress':  # > <
        f.px([(lx - 1, cy - 1), (lx, cy - 1), (lx + 1, cy), (lx, cy + 1), (lx - 1, cy + 1)], 'E')
        f.px([(rx + 2, cy - 1), (rx + 1, cy - 1), (rx, cy), (rx + 1, cy + 1), (rx + 2, cy + 1)], 'E')
    elif face == 'angry':  # slanted brows over open eyes
        for ex in (lx, rx):
            f.px([(ex, cy), (ex + 1, cy), (ex, cy + 1), (ex + 1, cy + 1)], 'E')
        f.px([(lx - 1, cy - 2), (lx, cy - 2), (lx + 1, cy - 1), (lx + 2, cy - 1)], 'O')
        f.px([(rx + 2, cy - 2), (rx + 1, cy - 2), (rx, cy - 1), (rx - 1, cy - 1)], 'O')
    elif face == 'cry':  # T T
        for ex in (lx, rx):
            f.px([(ex - 1, cy - 1), (ex, cy - 1), (ex + 1, cy - 1), (ex + 2, cy - 1), (ex, cy), (ex + 1, cy), (ex, cy + 1), (ex + 1, cy + 1)], 'E')
            f.px([(ex, cy + 2), (ex + 1, cy + 2), (ex, cy + 3), (ex + 1, cy + 4)], 'T')
    # blush
    if face not in ('cry',):
        f.px([(cx - 8, cy + 2), (cx - 7, cy + 2), (cx + 7, cy + 2), (cx + 8, cy + 2)], 'B')
    # nose + mouth
    f.px([(cx - 1, cy + 2), (cx, cy + 2)], 'N')
    if face in ('meow',):
        pass
    mouth = getattr(f, 'mouth', 'w')
    if mouth == 'w':
        f.px([(cx - 2, cy + 3), (cx - 1, cy + 4), (cx, cy + 4), (cx + 1, cy + 3)], 'O')
    elif mouth == 'open':
        f.px([(cx - 2, cy + 3), (cx - 1, cy + 3), (cx, cy + 3), (cx + 1, cy + 3),
              (cx - 2, cy + 4), (cx + 1, cy + 4), (cx - 1, cy + 5), (cx, cy + 5)], 'O')
        f.px([(cx - 1, cy + 4), (cx, cy + 4)], 'N')
    elif mouth == 'tongue':
        f.px([(cx - 2, cy + 3), (cx - 1, cy + 4), (cx, cy + 4), (cx + 1, cy + 3)], 'O')
        f.px([(cx - 1, cy + 5), (cx, cy + 5)], 'N')
    elif mouth == 'hiss':
        f.px([(cx - 2, cy + 3), (cx - 1, cy + 3), (cx, cy + 3), (cx + 1, cy + 3),
              (cx - 2, cy + 4), (cx + 1, cy + 4), (cx - 2, cy + 5), (cx - 1, cy + 5), (cx, cy + 5), (cx + 1, cy + 5)], 'O')
        f.px([(cx - 1, cy + 4), (cx, cy + 4)], 'N')
        f.px([(cx - 1, cy + 4)], 'R')
    elif mouth == 'wobble':  # little sad mouth
        f.px([(cx - 2, cy + 4), (cx - 1, cy + 3), (cx, cy + 3), (cx + 1, cy + 4)], 'O')


# ── poses (all facing right) ────────────────────────────────
def sit(face='open', tail=0, mouth='w', paw=None):
    f = Frame()
    f.mouth = mouth
    # tail curling up behind
    tip = [(9, 20), (11, 18)][tail]
    f.part(blob([(17, 35), (11, 34), (7, 30), (7, 25), tip], 1.6))
    # haunch + body
    f.part(ell([12, 22, 32, 38]))
    f.part(ell([18, 17, 36, 37]), belly=ell([25, 22, 35, 37]))
    # front legs
    if paw is None:
        leg(f, [26, 28, 29, 37])
        leg(f, [31, 28, 34, 37])
    else:
        leg(f, [26, 28, 29, 37])
    head(f, 30, 15, face)
    if paw is not None:  # raised paw near mouth
        py = 18 + paw
        f.part(blob([(34, 32), (35, 26), (33, py + 2)], 1.6), fill='L', shade=False)
        f.part(ell([30, py, 35, py + 4]), fill='L', shade=False)
    return f


def leg(f, box, fill='P'):
    x0, y0, x1, y1 = box
    f.part(rect(box), fill=fill, shade=False)
    if fill == 'P':
        f.px([(x, y) for x in range(x0, x1 + 1) for y in (y1 - 1, y1)], 'L')


def walk(i):
    f = Frame()
    bob = [0, -1, 0, -1][i]
    sw = [0, 1, 0, -1][i]
    ph = [(-2, 2, 2, -2), (0, 0, 0, 0), (2, -2, -2, 2), (0, 0, 0, 0)][i]
    lift = [(0, 0, 0, 0), (0, 2, 2, 0), (0, 0, 0, 0), (2, 0, 0, 2)][i]
    for (x, k) in ((14, 1), (28, 3)):
        leg(f, [x + ph[k], 28 + bob, x + ph[k] + 3, 37 - lift[k]], fill='D')
    f.part(blob([(10, 23 + bob), (6, 20 + bob), (4 + sw, 15), (5 + sw, 10), (8 + sw, 8)], 1.6))
    f.part(ell([7, 18 + bob, 36, 32 + bob]), belly=ell([16, 29 + bob, 30, 34 + bob]))
    for (x, k) in ((10, 0), (24, 2)):
        leg(f, [x + ph[k], 29 + bob, x + ph[k] + 3, 37 - lift[k]])
    head(f, 35, 16 + bob, 'open')
    return f


def sleep(i, face='sleep'):
    f = Frame()
    up = [0, -1][i]
    f.part(ell([6, 23 + up, 40, 38]))
    # tail wrapped along the front
    f.part(blob([(9, 34), (12, 36), (22, 37), (30, 36)], 1.5))
    f.mouth = 'w'
    head(f, 31, 27 + up, face, ears='droop')
    # front paws tucked under chin
    f.part(ell([24, 34, 30, 38]), fill='L', shade=False)
    f.part(ell([33, 34, 39, 38]), fill='L', shade=False)
    return f


def held(i):
    f = Frame()
    sway = [0, 1][i]
    f.mouth = 'wobble'
    f.part(blob([(24, 31), (27 + sway, 35), (26 + 2 * sway, 38)], 1.3))
    leg(f, [18 + sway, 29, 21 + sway, 38 - sway])
    leg(f, [27 + sway, 29, 30 + sway, 37 + sway])
    f.part(ell([16, 18, 32, 33]), belly=ell([19, 23, 29, 32]))
    f.part(blob([(17, 23), (13, 27 + sway)], 1.6), fill='L', shade=False)
    f.part(blob([(31, 23), (35, 27 - sway)], 1.6), fill='L', shade=False)
    head(f, 24, 14, 'distress')
    return f


def fall():
    f = Frame()
    f.mouth = 'open'
    f.part(blob([(10, 24), (6, 20), (5, 15), (7, 11)], 1.6))
    for a, b in (((12, 28), (7, 35)), ((30, 28), (36, 35))):
        f.part(blob([a, b], 1.6), fill='L', shade=False)
    f.part(ell([8, 18, 34, 32]), belly=ell([14, 26, 30, 33]))
    for a, b in (((15, 26), (12, 33)), ((27, 26), (31, 33))):
        f.part(blob([a, b], 1.6), fill='L', shade=False)
    head(f, 31, 15, 'wide')
    return f


def ouch():
    f = Frame()
    f.mouth = 'wobble'
    f.part(blob([(10, 36), (4, 37), (1, 36)], 1.4))
    f.part(blob([(10, 36), (3, 33)], 1.5), fill='L', shade=False)
    f.part(blob([(38, 36), (45, 33)], 1.5), fill='L', shade=False)
    f.part(ell([6, 29, 42, 39]))
    head(f, 25, 29, 'cry', ears='flat', squash=3)
    return f


def hiss():
    f = Frame()
    f.mouth = 'hiss'
    # bristled tail straight up
    f.part(blob([(15, 33), (10, 30), (8, 22), (8, 12), (10, 8)], 2.3))
    f.px([(5, 14), (5, 19), (12, 11), (12, 17)], 'O')
    # puffed body with spiky fur
    def puff(d):
        d.ellipse([10, 19, 34, 38], fill=255)
        for x, y in ((11, 22), (14, 18), (18, 16), (12, 27)):
            d.polygon([(x - 2, y + 3), (x, y - 2), (x + 2, y + 3)], fill=255)
    f.part(puff)
    f.part(ell([18, 17, 36, 37]), belly=ell([25, 22, 35, 37]))
    leg(f, [26, 28, 29, 37])
    leg(f, [31, 28, 34, 37])
    head(f, 30, 15, 'angry', ears='flat')
    return f


def stretch():
    f = Frame()
    f.mouth = 'open'
    f.part(blob([(12, 21), (8, 14), (8, 8), (11, 5)], 1.6))
    leg(f, [14, 24, 17, 37], fill='D')
    leg(f, [9, 24, 12, 37])
    f.part(blob([(13, 22), (22, 26), (31, 31)], 6), belly=ell([18, 28, 32, 36]))
    f.part(blob([(30, 36), (45, 36)], 1.5), fill='L', shade=False)
    head(f, 35, 27, 'happy')
    return f


def eat(i):
    f = Frame()
    f.mouth = ['open', 'w'][i]
    for x in (14, 28):
        leg(f, [x, 28, x + 3, 37], fill='D')
    f.part(blob([(10, 23), (6, 20), (4, 15), (5, 10), (8, 8)], 1.6))
    f.part(ell([7, 18, 34, 32]), belly=ell([16, 29, 30, 34]))
    for x in (10, 24):
        leg(f, [x, 29, x + 3, 37])
    head(f, 36, 25 + i, 'happy')
    return f


def cap(f, cx, top):
    """floppy nightcap with a pompom"""
    f.part(lambda d: d.polygon([(cx - 9, top + 3), (cx + 8, top + 2), (cx + 1, top - 6), (cx - 7, top - 5), (cx - 14, top + 3)], fill=255), fill='C')
    f.part(ell([cx - 18, top + 2, cx - 13, top + 7]), fill='R', shade=False)
    f.part(rect([cx - 9, top + 2, cx + 8, top + 3]), fill='R', shade=False)


def sleep_cap(i):
    f = sleep(i)
    up = [0, -1][i]
    cap(f, 31, 27 + up - 8)
    return f


def fish():
    f = Frame()
    f.part(lambda d: d.polygon([(30, 34), (35, 31), (35, 38)], fill=255), fill='F', shade=False)
    f.part(ell([16, 31, 31, 38]), fill='F')
    f.px([(19, 33)], 'E')
    f.px([(24, 33), (24, 34), (24, 35), (24, 36), (27, 33), (27, 34), (27, 35), (27, 36)], 'f')
    return f


FRAMES = [
    ('sit0', lambda: sit('open', 0)),
    ('sit1', lambda: sit('open', 1)),
    ('blink', lambda: sit('blink', 0)),
    ('meow', lambda: sit('happy', 1, mouth='open')),
    ('lick0', lambda: sit('happy', 0, mouth='tongue', paw=0)),
    ('lick1', lambda: sit('happy', 0, mouth='w', paw=2)),
    ('walk0', lambda: walk(0)),
    ('walk1', lambda: walk(1)),
    ('walk2', lambda: walk(2)),
    ('walk3', lambda: walk(3)),
    ('sleep0', lambda: sleep(0)),
    ('sleep1', lambda: sleep(1)),
    ('wake', lambda: sit('blink', 0, mouth='open')),
    ('held0', lambda: held(0)),
    ('held1', lambda: held(1)),
    ('fall', fall),
    ('ouch', ouch),
    ('purr0', lambda: sit('happy', 0)),
    ('purr1', lambda: sit('happy', 1)),
    ('hiss', hiss),
    ('stretch', stretch),
    ('eat0', lambda: eat(0)),
    ('eat1', lambda: eat(1)),
    ('cap0', lambda: sleep_cap(0)),
    ('cap1', lambda: sleep_cap(1)),
    ('fish', fish),
]

if __name__ == '__main__':
    strip = Image.new('RGBA', (GW * len(FRAMES), GH))
    for i, (name, fn) in enumerate(FRAMES):
        strip.paste(fn().rgba(), (i * GW, 0))
    strip.save(os.path.join(OUT, 'cat.png'), optimize=True)
    json.dump({n: i for i, (n, _) in enumerate(FRAMES)}, open(os.path.join(OUT, 'frames.json'), 'w'))
    # preview on both site backgrounds
    sc = 6
    big = strip.resize((strip.width * sc, GH * sc), Image.NEAREST)
    cols = 6
    rows = math.ceil(len(FRAMES) / cols)
    pv = Image.new('RGBA', (cols * GW * sc, rows * GH * sc * 2), (0, 0, 0, 255))
    for i in range(len(FRAMES)):
        fr = big.crop((i * GW * sc, 0, (i + 1) * GW * sc, GH * sc))
        x, y = (i % cols) * GW * sc, (i // cols) * GH * sc * 2
        dark = Image.new('RGBA', fr.size, (34, 14, 52, 255))
        light = Image.new('RGBA', fr.size, (238, 226, 255, 255))
        pv.paste(Image.alpha_composite(dark, fr), (x, y))
        pv.paste(Image.alpha_composite(light, fr), (x, y + GH * sc))
    pv.save(os.path.join(OUT, 'preview.png'))
    print('ok', len(FRAMES), 'frames')
