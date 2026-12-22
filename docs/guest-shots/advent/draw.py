# Draws the stand-in photos guests sent for the advent calendar's doors in its screenshots (door1.jpg …; door 5's, one a guest):
# one household thing each. Usage: python3 docs/guest-shots/advent/draw.py docs/guest-shots/advent
import sys, pathlib
from PIL import Image, ImageDraw, ImageFilter

OUT = pathlib.Path(sys.argv[1])
SS = 2  # drawn at twice the size, so edges come out smooth
W, H = 1200 * SS, 900 * SS

def room(wall, floor, y=620):
    im = Image.new("RGB", (W, H), wall); d = ImageDraw.Draw(im)
    d.rectangle([0, y * SS, W, H], fill=floor)
    d.rectangle([0, (y - 26) * SS, W, y * SS], fill=tuple(min(255, c + 30) for c in wall))
    return im
def s(*v): return [x * SS for x in v]
def shade(im, x0, y0, x1, y1, k=120):
    m = Image.new("L", im.size, 0); ImageDraw.Draw(m).ellipse(s(x0, y0, x1, y1), fill=k)
    im.paste((8, 5, 4), (0, 0), m.resize((W // 8, H // 8)).filter(ImageFilter.GaussianBlur(5)).resize((W, H)))
def rr(d, box, r, fill, outline=None, w=3): d.rounded_rectangle(s(*box), r * SS, fill=fill, outline=outline, width=w * SS)
def el(d, box, fill, outline=None, w=3): d.ellipse(s(*box), fill=fill, outline=outline, width=w * SS)
def poly(d, pts, fill): d.polygon([(x * SS, y * SS) for x, y in pts], fill=fill)
def line(d, pts, fill, w): d.line([(x * SS, y * SS) for x, y in pts], fill=fill, width=w * SS, joint="curve")

def scarf(d, x, y, w, col, stripe, tail=1):
    h = w * 0.22
    rr(d, (x - tail * -w * .18 - 26, y + h * .5, x - tail * -w * .18 + 26, y + h * .5 + w * .75), 8, col)
    for i in range(3):
        ty = y + h * .5 + w * .2 + i * w * .18
        d.rectangle(s(x + tail * w * .18 - 26, ty, x + tail * w * .18 + 26, ty + 11), fill=stripe)
    rr(d, (x - w / 2, y, x + w / 2, y + h), int(h / 2), col)
    for i in range(1, 6): d.rectangle(s(x - w / 2 + i * w / 6 - 5, y + 2, x - w / 2 + i * w / 6 + 5, y + h - 2), fill=stripe)

def fridge():
    im = Image.new("RGB", (W, H), (226, 236, 240)); d = ImageDraw.Draw(im)
    for y in (90, 700): d.rectangle(s(0, y, 1200, y + 16), fill=(176, 200, 208)); d.rectangle(s(0, y + 16, 1200, y + 22), fill=(140, 165, 175))
    el(d, (520, -120, 680, 20), (255, 255, 245))
    rr(d, (40, 430, 220, 700), 14, (214, 150, 60)); rr(d, (40, 430, 220, 480), 14, (120, 60, 30))
    rr(d, (980, 520, 1170, 700), 10, (120, 170, 90)); rr(d, (1000, 550, 1150, 640), 6, (240, 236, 220))
    return im, d

def door1():  # something red that has nothing to do with Christmas: a fire extinguisher
    im = room((196, 188, 170), (120, 86, 58)); shade(im, 400, 770, 860, 860); d = ImageDraw.Draw(im)
    rr(d, (480, 260, 720, 820), 70, (196, 30, 24)); rr(d, (505, 300, 540, 780), 16, (228, 90, 80)); rr(d, (560, 190, 640, 280), 10, (40, 38, 38))
    poly(d, [(540, 200), (760, 150), (770, 180), (560, 230)], (30, 30, 30)); line(d, [(560, 230), (420, 260), (400, 480), (430, 640)], (30, 30, 30), 26)
    rr(d, (520, 440, 700, 620), 6, (244, 240, 230)); poly(d, [(610, 460), (650, 540), (570, 540)], (196, 30, 24))
    for i in range(3): d.rectangle(s(540, 560 + i * 18, 680, 566 + i * 18), fill=(120, 116, 110))
    return im
def door2():  # a tower of five things never meant to be stacked
    im = room((120, 84, 70), (170, 130, 90)); shade(im, 380, 780, 840, 860); d = ImageDraw.Draw(im)
    rr(d, (430, 700, 780, 820), 10, (60, 96, 130)); d.rectangle(s(430, 720, 780, 730), fill=(230, 220, 190))
    el(d, (490, 560, 720, 706), (222, 130, 40)); el(d, (530, 580, 580, 610), (244, 180, 110))
    rr(d, (470, 520, 730, 566), 20, (240, 236, 228)); rr(d, (540, 330, 650, 524), 8, (176, 44, 40)); rr(d, (540, 380, 650, 450), 0, (245, 238, 220))
    poly(d, [(520, 330), (670, 320), (720, 270), (650, 236), (540, 250), (490, 300)], (120, 150, 90)); line(d, [(560, 250), (640, 140)], (90, 110, 60), 16)
    return im
def door4():  # a hat that is not a hat: a colander, on a head seen from behind
    im = room((70, 96, 88), (96, 66, 46), 760); d = ImageDraw.Draw(im)
    poly(d, [(300, 900), (360, 700), (520, 640), (690, 640), (850, 700), (910, 900)], (42, 66, 120)); rr(d, (540, 560, 670, 680), 30, (206, 150, 118))
    el(d, (440, 280, 770, 640), (92, 58, 36)); el(d, (420, 440, 470, 530), (206, 150, 118)); el(d, (742, 440, 792, 530), (206, 150, 118))
    d.pieslice(s(390, 130, 820, 600), 180, 360, fill=(176, 184, 188)); rr(d, (350, 352, 860, 386), 16, (206, 212, 214)); rr(d, (300, 350, 366, 376), 10, (150, 158, 162)); rr(d, (846, 350, 912, 376), 10, (150, 158, 162))
    for r in range(4):
        for c in range(9):
            x = 440 + c * 41 + (r % 2) * 20; y = 326 - r * 46
            if ((x - 605) / 200) ** 2 + ((y - 365) / 220) ** 2 < .93: el(d, (x - 9, y - 9, x + 9, y + 9), (70, 84, 86))
    return im
def door3():  # a snowman made of anything but snow: loo rolls
    im = room((198, 206, 196), (130, 150, 156)); shade(im, 400, 790, 820, 870); d = ImageDraw.Draw(im)
    for x0, y0, x1, y1 in ((440, 580, 770, 830), (480, 370, 730, 590), (520, 200, 690, 380)):
        rr(d, (x0, y0, x1, y1), 34, (250, 248, 242)); d.rectangle(s(x1 - 50, y0 + 26, x1 - 46, y1 - 20), fill=(222, 218, 208)); el(d, (x0 + 12, y0 - 14, x1 - 12, y0 + 34), (238, 234, 224)); el(d, ((x0 + x1) / 2 - 30, y0 - 2, (x0 + x1) / 2 + 30, y0 + 22), (150, 116, 84))
    for x in (570, 636): el(d, (x - 11, 270, x + 11, 292), (30, 26, 24))
    poly(d, [(600, 296), (600, 322), (700, 314)], (226, 110, 30))
    for y in (440, 500, 660, 730): el(d, (592, y, 618, y + 26), (120, 40, 34))
    line(d, [(490, 460), (340, 400)], (240, 210, 150), 12); line(d, [(720, 460), (880, 380)], (240, 210, 150), 12); scarf(d, 605, 356, 230, (180, 40, 40), (240, 220, 180))
    return im
def door5_mei():  # something in the fridge wearing a scarf: the milk
    im, d = fridge(); rr(d, (470, 330, 720, 702), 30, (250, 250, 246)); poly(d, [(480, 350), (540, 220), (650, 220), (710, 350)], (250, 250, 246)); rr(d, (536, 180, 654, 232), 8, (40, 110, 180))
    rr(d, (500, 500, 690, 630), 8, (90, 160, 210)); scarf(d, 596, 330, 280, (190, 34, 34), (245, 235, 210)); el(d, (556, 262, 574, 280), (30, 30, 34)); el(d, (616, 262, 634, 280), (30, 30, 34)); d.arc(s(566, 270, 624, 312), 20, 160, fill=(30, 30, 34), width=5 * SS)
    return im
def door5_greg():  # … an aubergine
    im, d = fridge(); el(d, (440, 330, 730, 708), (74, 34, 92)); el(d, (490, 180, 680, 440), (74, 34, 92)); el(d, (520, 230, 556, 330), (134, 90, 156)); poly(d, [(500, 224), (560, 160), (580, 110), (610, 112), (612, 160), (676, 226), (590, 206)], (84, 132, 60)); scarf(d, 586, 360, 260, (40, 110, 70), (240, 210, 120))
    return im
def door5_tom():  # … a sock on a sausage
    im, d = fridge(); rr(d, (380, 560, 840, 680), 58, (170, 90, 60)); rr(d, (400, 576, 800, 600), 12, (206, 134, 100)); rr(d, (360, 540, 560, 700), 40, (196, 196, 200)); d.rectangle(s(520, 542, 560, 698), fill=(150, 150, 158))
    return im
def door5_alex():  # … a wedge of cheese
    im, d = fridge(); poly(d, [(330, 700), (330, 430), (860, 560), (860, 700)], (246, 200, 70)); poly(d, [(330, 430), (470, 380), (860, 560)], (252, 222, 120))
    for x, y, r in ((420, 640, 26), (520, 560, 30), (720, 650, 30), (790, 600, 16), (390, 510, 18)): el(d, (x - r, y - r, x + r, y + r), (214, 160, 44))
    scarf(d, 610, 470, 270, (40, 80, 170), (240, 240, 240)); return im
def door5_priya():  # … the ketchup
    im, d = fridge(); rr(d, (490, 300, 700, 702), 50, (190, 28, 24)); poly(d, [(520, 330), (560, 200), (630, 200), (670, 330)], (190, 28, 24)); rr(d, (552, 130, 638, 214), 10, (244, 240, 230))
    rr(d, (500, 520, 690, 650), 10, (248, 240, 220)); el(d, (560, 545, 630, 615), (200, 40, 30)); scarf(d, 595, 320, 260, (250, 200, 60), (120, 40, 130), -1); return im
def door6():  # a Christmas carol, captured in one picture: We Three Kings
    im = room((86, 58, 70), (150, 108, 70), 560); shade(im, 260, 690, 960, 830)
    for x, turn, suit, robe in ((390, 14, (30, 28, 30), (40, 70, 130)), (600, 0, (190, 30, 30), (170, 36, 36)), (810, -14, (30, 28, 30), (40, 110, 70))):
        card = Image.new("RGBA", (300 * SS, 420 * SS)); d = ImageDraw.Draw(card)
        rr(d, (10, 10, 290, 410), 22, (250, 247, 238), (150, 140, 124), 3)
        for y in (30, 366): line(d, [(34, y), (34, y + 34)], suit, 7); line(d, [(56, y), (36, y + 17), (56, y + 34)], suit, 7)
        poly(d, [(80, 370), (100, 280), (200, 280), (220, 370)], robe); el(d, (104, 170, 196, 290), (224, 176, 146)); poly(d, [(106, 240), (194, 240), (150, 330)], (110, 78, 54))
        poly(d, [(96, 180), (90, 100), (122, 136), (150, 84), (178, 136), (210, 100), (204, 180)], (226, 176, 60)); el(d, (142, 146, 158, 162), (170, 36, 36))
        for ex in (132, 168): el(d, (ex - 5, 206, ex + 5, 216), (30, 26, 24))
        card = card.rotate(turn, expand=True, resample=Image.BICUBIC)
        im.paste(card, (x * SS - card.width // 2, 500 * SS - card.height // 2 + abs(turn) * 2 * SS), card)
    return im

vig = Image.new("L", (300, 225), 0); ImageDraw.Draw(vig).ellipse([-60, -56, 360, 281], fill=255); vig = vig.filter(ImageFilter.GaussianBlur(30)).resize((1200, 900))
noise = Image.effect_noise((1200, 900), 14).convert("RGB")
for name, make in list(globals().items()):
    if name.startswith("door") and callable(make):
        im = make().resize((1200, 900), Image.LANCZOS)
        im = Image.composite(im, Image.blend(im, Image.new("RGB", im.size, (20, 14, 10)), 0.45), vig)
        Image.blend(im, noise, 0.06).save(OUT / f"{name.replace('_', '-')}.jpg", quality=82)
