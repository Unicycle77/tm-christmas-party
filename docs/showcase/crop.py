"""Cuts docs/showcase/img from docs/screens (and the app's curtain, frame and font). Run after re-shooting a screen it uses:
python3 docs/showcase/crop.py   (needs Pillow)"""
from pathlib import Path
from shutil import copy
from PIL import Image

HERE = Path(__file__).parent
SCREENS, OUT, ASSETS = HERE.parent / "screens", HERE / "img", HERE.parent.parent / "src/assets"

def cut(screen, name, box, size):
    Image.open(SCREENS / f"{screen}.jpg").convert("RGB").crop(box).resize(size, Image.LANCZOS).save(OUT / f"{name}.jpg", quality=84)

# The tree's doors: screen, left, top, width (86 by 80)
DOORS = {
    "deck": ("deck-tree-main-fell", 790, 130, 750), "cracker": ("cracker-main-won", 1175, 303, 305), "santa": ("secret-santa-main-present", 460, 60, 860),
    "snowflake": ("snowflake-main-hanging", 307, 408, 326), "days": ("twelve-days-main-line", 300, 176, 625), "advent": ("advent-main-final", 285, 45, 420),
    "gingerbread": ("gingerbread-main-icing", 446, 48, 250), "jumper": ("ugly-jumper-main-walk", 510, 110, 580), "rudolph": ("rudolph-main-lit", 865, 345, 240),
    "bells": ("bells-main", 346, 325, 428),
}
# Behind each door, the TV: screen, left, top, width (16 by 9)
TVS = {
    "deck": ("deck-tree-main-fell", 0, 0, 1600), "cracker": ("cracker-main-won", 30, 30, 1440), "santa": ("secret-santa-main-wrong", 150, 70, 1300),
    "snowflake": ("snowflake-main-scores", 0, 0, 1600), "days": ("twelve-days-main-line", 210, 150, 1200), "advent": ("advent-main-named", 0, 0, 1600),
    "gingerbread": ("gingerbread-main-icing", 90, 30, 1420), "jumper": ("ugly-jumper-main-everyone", 0, 0, 1600), "rudolph": ("rudolph-main-lit", 200, 50, 1280),
    "bells": ("bells-main-done", 70, 40, 1480), "prize": ("haul-main-winner", 0, 0, 1600), "secret": ("main-secret-tasks", 230, 70, 1140),
    "photos": ("photos-main-everyone", 0, 0, 1600), "headshot": ("headshot-main-everyone", 0, 0, 1600),
    "end": ("ugly-jumper-main-scores", 100, 0, 1390),
}
# The two phones, cut to the card: screens, top, bottom
PHONES = {
    "deck": ("deck-tree-guest-hang", "deck-tree-guest-pick", 190, 1390), "cracker": ("cracker-guest-pull", "cracker-guest-won", 190, 1010),
    "santa": ("secret-santa-guest-drawn", "secret-santa-guest-guess", 190, 1240), "snowflake": ("snowflake-guest-cutting", "snowflake-guest-sent", 190, 1430),
    "days": ("twelve-days-guest-dealt", "twelve-days-guest-picked", 190, 1480), "advent": ("advent-guest-open", "advent-guest-sent", 190, 1630),
    "gingerbread": ("gingerbread-guest-icing", "gingerbread-guest-sent", 190, 1350), "jumper": ("ugly-jumper-guest-knitting", "ugly-jumper-guest-wearing", 190, 1310),
    "rudolph": ("rudolph-guest-look", "rudolph-guest-tapped", 300, 1380), "bells": ("bells-guest-up", "bells-guest-watch", 190, 1570),
    "prize": ("guest-home-prize-ask", "guest-prize-photos", 190, 1245), "secret": ("guest-checkin-envelopes", "guest-secret-open", 190, 1160),
    "photos": ("guest-task-photos", "guest-task-photos-sent", 190, 1210), "headshot": ("guest-checkin-headshot", "guest-checkin-headshot-picked", 190, 1360),
}
OUT.mkdir(exist_ok=True)
for k, (s, x, y, w) in DOORS.items(): cut(s, f"door-{k}", (x, y, x + w, y + w * 80 // 86), (344, 320))
for k, (s, x, y, w) in TVS.items(): cut(s, f"tv-{k}", (x, y, x + w, y + w * 9 // 16), (1120, 630))
for k, (a, b, top, end) in PHONES.items():
    for n, s in enumerate((a, b), 1): cut(s, f"phone-{k}-{n}", (0, top, 780, end), (560, (end - top) * 560 // 780))
for f in ("curtains.webp", "frame.png", "veteran_typewriter-webfont.woff2"): copy(ASSETS / f, OUT / f)
