# Draws the stand-in "staged" photos for The twelve days' screenshots (day1.jpg … day12.jpg, no day10: Tom never sent his):
# N household things on a surface, lit from the top left. Usage: python3 docs/guest-shots/twelve-days/draw.py docs/guest-shots/twelve-days
import math, random, sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops

OUT = sys.argv[1]
W, H = 1200, 900

def surface(kind, w=W, h=H, seed=0):
    rnd = random.Random(seed)
    im = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(im)
    if kind == "wood":
        for y in range(h):
            for band in range(1):
                pass
        base = (150, 100, 60)
        for x in range(0, w, 3):
            v = int(18 * math.sin(x / 37.0) + 10 * math.sin(x / 9.0 + 1.3) + rnd.randint(-6, 6))
            d.line([(x, 0), (x, h)], fill=(base[0] + v, base[1] + v * 2 // 3, base[2] + v // 2), width=3)
        for i in range(5):
            x = rnd.randint(0, w); d.line([(x, 0), (x + rnd.randint(-40, 40), h)], fill=(110, 70, 40), width=2)
    elif kind == "mat":
        im.paste((92, 150, 160), (0, 0, w, h))
        for i in range(9000):
            x, y = rnd.randint(0, w), rnd.randint(0, h); c = rnd.randint(-25, 25)
            d.ellipse([x, y, x + 6, y + 6], fill=(92 + c, 150 + c, 160 + c))
    elif kind == "cloth":
        im.paste((200, 40, 40), (0, 0, w, h))
        for x in range(0, w, 60):
            d.rectangle([x, 0, x + 28, h], fill=(225, 220, 210))
        for y in range(0, h, 60):
            d.rectangle([0, y, w, y + 28], fill=(215, 120, 110))
        im = Image.blend(im, Image.new("RGB", (w, h), (200, 60, 50)), 0.35)
    elif kind == "counter":
        im.paste((215, 210, 200), (0, 0, w, h))
        for i in range(6000):
            x, y = rnd.randint(0, w), rnd.randint(0, h); c = rnd.randint(-30, 10)
            d.point((x, y), fill=(215 + c, 210 + c, 200 + c))
    elif kind == "carpet":
        im.paste((120, 105, 90), (0, 0, w, h))
        for i in range(20000):
            x, y = rnd.randint(0, w), rnd.randint(0, h); c = rnd.randint(-20, 20)
            d.point((x, y), fill=(120 + c, 105 + c, 90 + c))
    # vignette, as a phone camera has
    vig = Image.new("L", (w, h), 0)
    ImageDraw.Draw(vig).ellipse([-w * 0.2, -h * 0.25, w * 1.2, h * 1.25], fill=255)
    vig = vig.filter(ImageFilter.GaussianBlur(120))
    return Image.composite(im, Image.new("RGB", (w, h), (30, 20, 15)), vig)

def shadow(im, shape_fn, off=(14, 18), blur=14, strength=110):
    m = Image.new("L", im.size, 0); shape_fn(ImageDraw.Draw(m), 255)
    m = ImageChops.offset(m, *off).filter(ImageFilter.GaussianBlur(blur)).point(lambda v: v * strength // 255)
    im.paste((10, 6, 4), (0, 0), m)

def disc(im, cx, cy, r, col, hi=(255, 255, 255), ring=None):
    shadow(im, lambda d, f: d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=f))
    d = ImageDraw.Draw(im)
    for k in range(r, 0, -2):
        t = k / r
        c = tuple(int(col[i] * (0.65 + 0.35 * (1 - t)) + hi[i] * 0.25 * (1 - t) ** 3) for i in range(3))
        ox, oy = (1 - t) * -r * 0.35, (1 - t) * -r * 0.35
        d.ellipse([cx - k + ox, cy - k + oy, cx + k + ox, cy + k + oy], fill=c)
    if ring:
        d.ellipse([cx - r * ring, cy - r * ring, cx + r * ring, cy + r * ring], fill=tuple(int(v * 0.45) for v in col))

def ellipse(im, cx, cy, rx, ry, col, angle=0):
    layer = Image.new("RGBA", (int(rx * 2 + 40), int(ry * 2 + 40)), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for k in range(100, 0, -4):
        t = k / 100
        c = tuple(int(col[i] * (0.6 + 0.45 * (1 - t))) for i in range(3)) + (255,)
        d.ellipse([20 + rx * (1 - t) * 0.7, 20 + ry * (1 - t) * 0.5, 20 + rx + rx * t, 20 + ry + ry * t * 0.95], fill=c)
    layer = layer.rotate(angle, expand=True, resample=Image.BICUBIC)
    sh = Image.new("L", layer.size, 0); sh.paste(layer.split()[3].point(lambda v: v * 120 // 255))
    sh = sh.filter(ImageFilter.GaussianBlur(12))
    x, y = int(cx - layer.width / 2), int(cy - layer.height / 2)
    im.paste((10, 6, 4), (x + 12, y + 16), sh)
    im.paste(layer, (x, y), layer)

def rect(im, x, y, w, h, col, angle=0, r=10, top=None):
    layer = Image.new("RGBA", (w + 4, h + 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle([2, 2, w + 2, h + 2], r, fill=col + (255,))
    d.rounded_rectangle([2, 2, w * 0.35, h + 2], r, fill=tuple(min(255, int(v * 1.15)) for v in col) + (255,))
    if top: d.rounded_rectangle([2, 2, w + 2, h * 0.22], r, fill=top + (255,))
    layer = layer.rotate(angle, expand=True, resample=Image.BICUBIC)
    sh = layer.split()[3].point(lambda v: v * 120 // 255).filter(ImageFilter.GaussianBlur(10))
    im.paste((10, 6, 4), (int(x - layer.width / 2) + 12, int(y - layer.height / 2) + 16), sh)
    im.paste(layer, (int(x - layer.width / 2), int(y - layer.height / 2)), layer)

def grid(n, cols, w=W, h=H, jitter=30, seed=1, margin=170):
    rnd = random.Random(seed); rows = math.ceil(n / cols); pts = []
    for i in range(n):
        r, c = divmod(i, cols)
        in_row = min(cols, n - r * cols)
        x = w / 2 + (c - (in_row - 1) / 2) * (w - 2 * margin) / max(1, cols - 1 if cols > 1 else 1) * (1 if cols > 1 else 0)
        y = h / 2 + (r - (rows - 1) / 2) * (h - 2 * margin) / max(1, rows - 1) * (1 if rows > 1 else 0)
        pts.append((x + rnd.randint(-jitter, jitter), y + rnd.randint(-jitter, jitter)))
    return pts

def save(im, name):
    im = im.filter(ImageFilter.GaussianBlur(0.6))
    im.save(f"{OUT}/{name}.jpg", quality=86)

# 1 Priya: a partridge in a pear tree. A pear on a plate under a sprig of rosemary, a toy bird on top.
im = surface("wood", 900, 1200, 1)
disc(im, 450, 700, 330, (240, 238, 232)); disc(im, 450, 700, 270, (250, 248, 244))
ellipse(im, 450, 720, 150, 190, (190, 200, 70))
ellipse(im, 450, 560, 95, 110, (196, 206, 80))
rect(im, 455, 430, 16, 70, (90, 60, 30), 8, r=6)
ellipse(im, 520, 470, 60, 32, (140, 90, 60), -20)
disc(im, 560, 455, 7, (20, 20, 20))
save(im, "day1")
# 2 Greg: two turtle doves. Two grey socks.
im = surface("carpet", seed=2)
for x, a in ((420, 25), (780, -15)):
    rect(im, x, 450, 170, 420, (150, 150, 160), a, r=60, top=(200, 200, 205))
save(im, "day2")
# 3 Mei: three French hens. Three eggs on a striped tea towel.
im = surface("cloth", seed=3)
for (x, y) in ((380, 420), (620, 520), (840, 380)):
    ellipse(im, x, y, 95, 125, (235, 215, 180), random.Random(x).randint(-30, 30))
save(im, "day3")
# 4 Sam: four calling birds. Four phones.
im = surface("wood", seed=4)
for i, (x, y) in enumerate(grid(4, 4, jitter=20, seed=4, margin=200)):
    rect(im, x, y, 150, 300, (30, 30, 34), random.Random(i).randint(-10, 10), r=22, top=None)
save(im, "day4")
# 5 Alex: five gold rings. Five bangles on a dark counter.
im = surface("counter", seed=5)
im = Image.blend(im, Image.new("RGB", im.size, (40, 40, 48)), 0.75)
for i, (x, y) in enumerate(grid(5, 3, jitter=40, seed=5, margin=260)):
    disc(im, int(x), int(y), 120, (215, 170, 60), ring=0.72)
save(im, "day5")
# 6 Tom: six geese a-laying. Six eggs in a carton.
im = surface("counter", seed=6)
rect(im, 600, 450, 900, 420, (170, 160, 150), 0, r=24)
for (x, y) in grid(6, 3, w=1200, h=900, jitter=4, seed=6, margin=380):
    disc(im, int(x), int(y), 82, (210, 160, 110))
save(im, "day6")
# 7 Greg: seven swans a-swimming. Upturned mugs on a bath mat, but only six of them.
im = surface("mat", seed=7)
for i, (x, y) in enumerate(grid(6, 3, jitter=40, seed=7, margin=240)):
    col = [(245, 245, 240), (230, 230, 225), (250, 250, 248)][i % 3]
    disc(im, int(x), int(y), 125, col, ring=0.25)
save(im, "day7")
# 8 Priya: eight maids a-milking. Eight glasses of milk.
im = surface("wood", seed=8)
for (x, y) in grid(8, 4, jitter=20, seed=8, margin=200):
    disc(im, int(x), int(y), 95, (200, 215, 225)); disc(im, int(x), int(y), 78, (250, 250, 246))
save(im, "day8")
# 9 Mei: nine ladies dancing. Nine clothes pegs, standing in a ring.
im = surface("counter", seed=9)
for k in range(9):
    a = k / 9 * math.tau
    rect(im, 600 + 300 * math.cos(a), 450 + 300 * math.sin(a), 40, 180, [(230, 80, 90), (90, 170, 230), (240, 200, 70)][k % 3], math.degrees(-a) + 90, r=10)
save(im, "day9")
# 11 Sam: eleven pipers piping. Eleven straws.
im = surface("wood", 900, 1200, seed=11)
for k in range(11):
    rect(im, 120 + k * 66, 600, 26, 820, [(240, 80, 80), (250, 250, 250)][k % 2], random.Random(k).randint(-4, 4), r=12)
save(im, "day11")
# 12 Alex: twelve drummers drumming. Twelve tins, from above.
im = surface("carpet", seed=12)
for i, (x, y) in enumerate(grid(12, 4, jitter=14, seed=12, margin=170)):
    disc(im, int(x), int(y), 102, [(200, 200, 205), (180, 40, 40), (200, 200, 205)][i % 3], ring=0.86)
save(im, "day12")
