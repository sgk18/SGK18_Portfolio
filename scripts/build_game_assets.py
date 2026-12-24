"""Draws the original pixel art used by the /play page.

Run from the repository root:  python scripts/build_game_assets.py
Output goes to public/game/.
"""

import random
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "public" / "game"

# Night-city palette
INK = (8, 9, 20, 255)
SKY_TOP = (9, 10, 28)
SKY_BOTTOM = (43, 22, 66)
CYAN = (64, 224, 255, 255)
MAGENTA = (255, 72, 176, 255)
RED = (227, 0, 15, 255)
AMBER = (255, 196, 92, 255)
WHITE = (244, 246, 255, 255)

FONT = {
    "A": "010101111101101", "B": "110101110101110", "C": "011100100100011",
    "D": "110101101101110", "E": "111100110100111", "F": "111100110100100",
    "G": "011100101101011", "H": "101101111101101", "I": "111010010010111",
    "L": "100100100100111", "M": "101111111101101", "N": "110101101101101",
    "O": "010101101101010", "P": "110101110100100", "R": "110101110101101",
    "S": "011100010001110", "T": "111010010010010", "U": "101101101101111",
    "V": "101101101101010", "Y": "101101010010010", " ": "000000000000000",
    "J": "001001001101010", "K": "101101110101101", "W": "101101101111101",
    "Q": "010101101110011", "0": "111101101101111", "2": "110001010100111",
    "6": "011100110101010",
}


def text(draw, x, y, value, color, scale=1):
    for char in value:
        bits = FONT[char]
        for i, bit in enumerate(bits):
            if bit == "1":
                px, py = x + (i % 3) * scale, y + (i // 3) * scale
                draw.rectangle([px, py, px + scale - 1, py + scale - 1], fill=color)
        x += 4 * scale


def outline(img, color=INK):
    """Adds a 1px outline around every opaque pixel."""
    src = img.load()
    out = img.copy()
    dst = out.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            if src[x, y][3]:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3]:
                    dst[x, y] = color
                    break
    return out


# ── Guide drone ─────────────────────────────────────────────────────────
DRONE_W, DRONE_H = 56, 44


def drone_frame(i):
    """Frames 0-2 hover with a flickering thruster, frame 3 blinks."""
    img = Image.new("RGBA", (DRONE_W, DRONE_H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    shell, light, shade, dark = (206, 214, 236, 255), (244, 247, 255, 255), (142, 150, 186, 255), (84, 90, 128, 255)
    # Side pods with rotors
    for x in (4, 43):
        d.rectangle([x, 15, x + 8, 24], fill=shade)
        d.rectangle([x, 15, x + 8, 17], fill=shell)
        d.rectangle([x + 1, 21, x + 7, 22], fill=RED)
        d.rectangle([x + 3, 11, x + 5, 14], fill=dark)
        reach = (7, 5, 2, 6)[i]
        d.line([(x + 4 - reach, 10), (x + 4 + reach, 10)], fill=light)
    d.rectangle([12, 18, 43, 20], fill=dark)
    # Body, shaded from the top left
    d.ellipse([12, 6, 43, 34], fill=shade)
    d.ellipse([12, 5, 42, 31], fill=shell)
    d.ellipse([16, 7, 32, 17], fill=light)
    d.arc([12, 6, 43, 34], 20, 160, fill=dark, width=2)
    # Visor and eyes
    d.rounded_rectangle([18, 13, 42, 25], 5, fill=INK)
    d.line([(21, 14), (38, 14)], fill=(48, 56, 104, 255))
    for x in (25, 34):
        if i == 3:
            d.line([(x, 20), (x + 3, 20)], fill=CYAN)
        else:
            d.rectangle([x, 17, x + 3, 22], fill=CYAN)
            d.rectangle([x, 17, x + 1, 18], fill=WHITE)
    # Antenna and thruster
    d.line([(27, 2), (27, 5)], fill=dark)
    d.rectangle([26, 1, 28, 2], fill=RED if i % 2 == 0 else AMBER)
    d.rectangle([22, 33, 33, 35], fill=dark)
    img = outline(img)
    d = ImageDraw.Draw(img)
    for k in range((6, 4, 5, 6)[i]):
        half = max(0, 4 - k * 3 // 4)
        d.line([(27 - half, 37 + k), (28 + half, 37 + k)], fill=(WHITE, CYAN, CYAN, MAGENTA, MAGENTA, MAGENTA)[k])
    return img


def build_drone():
    sheet = Image.new("RGBA", (DRONE_W * 4, DRONE_H), (0, 0, 0, 0))
    for i in range(4):
        sheet.paste(drone_frame(i), (i * DRONE_W, 0))
    sheet.save(OUT / "drone.png")


# ── Sky and parallax skyline ────────────────────────────────────────────
W, H = 480, 270
GROUND_Y = 232


def build_sky():
    img = Image.new("RGBA", (W, H))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = (y // 6 * 6) / H
        color = tuple(round(a + (b - a) * t) for a, b in zip(SKY_TOP, SKY_BOTTOM))
        d.line([(0, y), (W, y)], fill=color + (255,))
    rng = random.Random(7)
    for _ in range(90):
        x, y = rng.randrange(W), rng.randrange(150)
        img.putpixel((x, y), (200, 210, 255, rng.choice((90, 150, 255))))
    d.ellipse([372, 26, 408, 62], fill=(255, 226, 214, 255))
    d.ellipse([384, 20, 420, 56], fill=(13, 13, 34, 255))
    img.save(OUT / "sky.png")
    return img


def skyline(seed, body, window_colors, min_h, max_h, lit, name):
    """A skyline that tiles horizontally."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    rng = random.Random(seed)
    x = 0
    while x < W:
        width = min(rng.randrange(26, 58), W - x)
        if W - (x + width) < 20:
            width = W - x
        top = GROUND_Y - rng.randrange(min_h, max_h)
        d.rectangle([x, top, x + width - 1, H], fill=body)
        d.line([(x, top), (x + width - 1, top)], fill=tuple(min(255, c + 22) for c in body[:3]) + (255,))
        if rng.random() < 0.4:
            mast = x + width // 2
            d.line([(mast, top - 14), (mast, top)], fill=body)
            d.point((mast, top - 15), fill=RED)
        for wy in range(top + 6, GROUND_Y - 8, 8):
            for wx in range(x + 4, x + width - 5, 7):
                if rng.random() < lit:
                    d.rectangle([wx, wy, wx + 2, wy + 3], fill=rng.choice(window_colors))
        x += width
    img.save(OUT / f"{name}.png")
    return img


def build_skylines():
    return [
        skyline(3, (27, 22, 56, 255), [(90, 90, 160, 255)], 70, 165, 0.16, "skyline-far"),
        skyline(11, (20, 18, 43, 255), [(70, 140, 190, 255), (170, 70, 150, 255)], 50, 125, 0.2, "skyline-mid"),
        skyline(29, (13, 13, 30, 255), [AMBER, CYAN], 26, 66, 0.14, "skyline-near"),
    ]


def build_ground():
    img = Image.new("RGBA", (32, H - GROUND_Y), (18, 18, 34, 255))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 31, 2], fill=(66, 70, 108, 255))
    d.line([(0, 3), (31, 3)], fill=CYAN)
    d.rectangle([0, 4, 31, 13], fill=(34, 36, 62, 255))
    d.line([(0, 4), (0, 13)], fill=INK)
    d.line([(16, 4), (16, 13)], fill=INK)
    d.rectangle([6, 24, 21, 26], fill=(120, 120, 160, 255))
    img.save(OUT / "ground.png")
    return img


# ── Office building (work street) ───────────────────────────────────────
def build_office():
    w, h = 144, 132
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rectangle([4, 16, w - 5, h - 1], fill=(36, 34, 70, 255))
    d.rectangle([4, 16, w - 5, 21], fill=(68, 66, 118, 255))
    d.rectangle([4, 16, 9, h - 1], fill=(52, 50, 92, 255))
    # Roof unit
    d.rectangle([100, 6, 122, 15], fill=(52, 50, 92, 255))
    d.line([(111, 0), (111, 6)], fill=(120, 120, 170, 255))
    d.point((111, 0), fill=RED)
    # Neon sign
    d.rectangle([34, 27, 109, 50], fill=INK, outline=MAGENTA)
    text(d, 43, 31, "SOCIO", CYAN, scale=3)
    # Upper windows
    for x in (16, 46, 76, 106):
        d.rectangle([x, 58, x + 20, 76], fill=(255, 196, 92, 255))
        d.rectangle([x, 58, x + 20, 59], fill=(255, 226, 160, 255))
        d.line([(x + 10, 58), (x + 10, 76)], fill=(60, 40, 40, 255))
        # Desk with a monitor
        d.rectangle([x + 2, 73, x + 18, 74], fill=(120, 72, 60, 255))
        d.rectangle([x + 12, 67, x + 17, 71], fill=INK)
    # Awning
    for i, x in enumerate(range(42, 102, 6)):
        d.rectangle([x, 86, x + 5, 92], fill=RED if i % 2 == 0 else WHITE)
    # Sliding door
    d.rectangle([52, 93, 91, h - 1], fill=INK)
    d.rectangle([54, 95, 70, h - 1], fill=(60, 150, 190, 255))
    d.rectangle([73, 95, 89, h - 1], fill=(60, 150, 190, 255))
    d.line([(57, 99), (66, 118)], fill=(170, 230, 250, 255))
    d.line([(76, 99), (85, 118)], fill=(170, 230, 250, 255))
    # Side windows and QR board
    for x in (16, 106):
        d.rectangle([x, 92, x + 22, 116], fill=(30, 70, 104, 255), outline=(90, 90, 140, 255))
    rng = random.Random(5)
    for yy in range(96, 113, 2):
        for xx in range(19, 36, 2):
            if rng.random() < 0.5:
                d.rectangle([xx, yy, xx + 1, yy + 1], fill=WHITE)
    text(d, 112, 101, "LIVE", CYAN)
    return outline(img)


# ── Zone props ──────────────────────────────────────────────────────────
# Each prop is a two-frame sheet: frame 0 is off, frame 1 is on.
PW, PH = 160, 150
DARK = (36, 34, 70, 255)
MID = (52, 50, 92, 255)
LIGHT = (90, 90, 140, 255)
OFF = (58, 58, 90, 255)


def pick(on, lit):
    return lit if on else OFF


def centered(draw, y, value, color, scale=1, cx=PW // 2):
    text(draw, cx - (len(value) * 4 - 1) * scale // 2, y, value, color, scale)


def save_prop(name, painter):
    sheet = Image.new("RGBA", (PW * 2, PH), (0, 0, 0, 0))
    for i, on in enumerate((False, True)):
        frame = Image.new("RGBA", (PW, PH), (0, 0, 0, 0))
        painter(ImageDraw.Draw(frame), on)
        sheet.paste(outline(frame), (i * PW, 0))
    sheet.save(OUT / f"prop-{name}.png")


def paint_sign(d, on):
    for x in (30, 127):
        d.rectangle([x, 70, x + 3, PH - 1], fill=MID)
    d.rectangle([8, 22, 151, 74], fill=INK, outline=pick(on, CYAN), width=2)
    centered(d, 33, "SURYACHALAM", pick(on, WHITE), 3)
    centered(d, 58, "PRODUCT ENGINEER", pick(on, MAGENTA))


def paint_desk(d, on):
    d.rectangle([8, 24, 151, PH - 1], fill=DARK)
    d.polygon([(2, 26), (80, 2), (157, 26)], fill=MID)
    centered(d, 30, "ABOUT", pick(on, CYAN), 2)
    d.rectangle([24, 48, 135, 112], fill=pick(on, (255, 196, 92, 255)) if on else INK, outline=LIGHT, width=2)
    d.line([(80, 48), (80, 112)], fill=LIGHT)
    # Desk, monitor and mug
    d.rectangle([34, 96, 126, 100], fill=(96, 62, 58, 255))
    d.rectangle([38, 100, 42, 112], fill=(96, 62, 58, 255))
    d.rectangle([118, 100, 122, 112], fill=(96, 62, 58, 255))
    d.rectangle([52, 70, 92, 92], fill=INK)
    d.rectangle([55, 73, 89, 89], fill=(14, 30, 48, 255) if on else INK)
    if on:
        for y, w, c in ((76, 20, CYAN), (80, 28, WHITE), (84, 14, MAGENTA)):
            d.line([(58, y), (58 + w, y)], fill=c)
    d.rectangle([70, 92, 74, 96], fill=INK)
    d.rectangle([104, 88, 110, 95], fill=RED)


def paint_lab(d, on):
    d.rectangle([6, 34, 153, PH - 1], fill=(24, 40, 62, 255))
    d.rectangle([6, 34, 153, 40], fill=MID)
    d.rectangle([28, 10, 131, 32], fill=INK, outline=pick(on, CYAN))
    centered(d, 16, "SKILL LAB", pick(on, CYAN), 2)
    rng = random.Random(9)
    for x in (16, 62, 108):
        d.rectangle([x, 52, x + 36, 108], fill=INK, outline=LIGHT)
        for y in range(58, 104, 5):
            if on:
                d.line([(x + 4, y), (x + 4 + rng.randrange(8, 28), y)],
                       fill=rng.choice((CYAN, MAGENTA, AMBER, WHITE)))
    d.rectangle([60, 122, 99, PH - 1], fill=INK)


def paint_stage(d, on):
    d.rectangle([4, 30, 155, 40], fill=MID)
    for x in (10, 146):
        d.rectangle([x, 40, x + 4, PH - 1], fill=LIGHT)
    centered(d, 46, "JAVAFEST", pick(on, AMBER), 3)
    centered(d, 68, "2026", pick(on, WHITE), 2)
    for x, c in ((28, CYAN), (80, MAGENTA), (132, AMBER)):
        d.rectangle([x - 4, 40, x + 4, 44], fill=INK)
        if on:
            for y in range(80, 132, 4):
                half = (y - 44) // 8
                d.line([(x - half, y), (x + half, y)], fill=c)
    d.rectangle([4, 132, 155, PH - 1], fill=(96, 62, 58, 255))
    d.rectangle([4, 132, 155, 135], fill=RED)


def paint_billboard(d, on):
    for x in (36, 120):
        d.rectangle([x, 96, x + 5, PH - 1], fill=LIGHT)
    d.rectangle([4, 14, 155, 100], fill=INK, outline=MID, width=4)
    centered(d, 24, "PROJECTS", pick(on, MAGENTA), 3)
    for i, c in enumerate((CYAN, AMBER, RED)):
        x = 16 + i * 44
        d.rectangle([x, 48, x + 38, 88], fill=pick(on, c))
        d.rectangle([x + 4, 53, x + 34, 58], fill=INK)
        for y in (66, 72, 78):
            d.line([(x + 5, y), (x + 29, y)], fill=INK)
    for x in (30, 80, 130):
        d.rectangle([x - 4, 8, x + 4, 12], fill=pick(on, WHITE))


def paint_library(d, on):
    d.rectangle([8, 20, 151, PH - 1], fill=(62, 40, 56, 255))
    d.rectangle([8, 20, 151, 28], fill=(104, 70, 78, 255))
    d.rectangle([34, 2, 125, 18], fill=INK, outline=pick(on, AMBER))
    centered(d, 6, "ICSDI 2026", pick(on, AMBER), 2)
    rng = random.Random(13)
    for shelf in (60, 92, 124):
        d.rectangle([14, shelf, 145, shelf + 3], fill=(150, 104, 80, 255))
        x = 16
        while x < 140:
            w, h = rng.randrange(3, 7), rng.randrange(18, 27)
            color = rng.choice((CYAN, MAGENTA, RED, AMBER, WHITE))
            d.rectangle([x, shelf - h, x + w - 1, shelf - 1], fill=color if on else OFF)
            x += w + 1


def cup(d, x, y, color):
    d.rectangle([x - 9, y, x + 9, y + 12], fill=color)
    d.rectangle([x - 14, y + 2, x - 10, y + 8], outline=color)
    d.rectangle([x + 10, y + 2, x + 14, y + 8], outline=color)
    d.rectangle([x - 2, y + 13, x + 2, y + 19], fill=color)
    d.rectangle([x - 8, y + 20, x + 8, y + 23], fill=color)


def paint_trophy(d, on):
    d.rectangle([20, 8, 139, 28], fill=INK, outline=pick(on, AMBER))
    centered(d, 13, "TROPHY HALL", pick(on, AMBER), 2)
    for x, top, color in ((34, 112, (200, 210, 230, 255)), (80, 96, AMBER), (126, 120, (205, 127, 80, 255))):
        d.rectangle([x - 18, top, x + 18, PH - 1], fill=MID)
        d.rectangle([x - 20, top, x + 20, top + 4], fill=LIGHT)
        if on:
            cup(d, x, top - 34, color)
            for dx, dy in ((-18, -38), (17, -30), (0, -44)):
                d.line([(x + dx - 2, top + dy), (x + dx + 2, top + dy)], fill=WHITE)
                d.line([(x + dx, top + dy - 2), (x + dx, top + dy + 2)], fill=WHITE)


def paint_tower(d, on):
    for y in range(30, PH - 1, 20):
        spread = 10 + (y - 30) // 5
        nxt = 10 + (min(y + 20, PH - 1) - 30) // 5
        d.line([(80 - spread, y), (80 + nxt, min(y + 20, PH - 1))], fill=MID, width=2)
        d.line([(80 + spread, y), (80 - nxt, min(y + 20, PH - 1))], fill=MID, width=2)
        d.line([(80 - spread, y), (80 + spread, y)], fill=LIGHT)
    d.line([(70, 30), (46, PH - 1)], fill=LIGHT, width=3)
    d.line([(90, 30), (114, PH - 1)], fill=LIGHT, width=3)
    d.line([(80, 14), (80, 30)], fill=LIGHT, width=2)
    d.ellipse([76, 8, 84, 16], fill=pick(on, RED))
    if on:
        for r in (14, 24):
            d.arc([80 - r, 12 - r, 80 + r, 12 + r], 150, 210, fill=CYAN)
            d.arc([80 - r, 12 - r, 80 + r, 12 + r], -30, 30, fill=CYAN)
    d.rectangle([100, 46, 157, 64], fill=INK, outline=pick(on, CYAN))
    centered(d, 51, "CONTACT", pick(on, CYAN), 1, cx=128)


def paint_office_states():
    """The work street office, with its doors shut (off) and open (on)."""
    open_office = build_office()
    closed = open_office.copy()
    d = ImageDraw.Draw(closed)
    d.rectangle([54, 95, 89, 131], fill=(26, 40, 62, 255))
    d.line([(72, 95), (72, 131)], fill=INK)
    d.rectangle([68, 112, 69, 118], fill=WHITE)
    d.rectangle([75, 112, 76, 118], fill=WHITE)
    lit = open_office.copy()
    d2 = ImageDraw.Draw(lit)
    d2.rectangle([54, 95, 89, 131], fill=(255, 214, 140, 255))
    d2.rectangle([54, 95, 57, 131], fill=(60, 150, 190, 255))
    d2.rectangle([86, 95, 89, 131], fill=(60, 150, 190, 255))
    sheet = Image.new("RGBA", (PW * 2, PH), (0, 0, 0, 0))
    for i, frame in enumerate((closed, lit)):
        sheet.paste(frame, (i * PW + (PW - frame.width) // 2, PH - frame.height))
    sheet.save(OUT / "prop-office.png")


def build_paper():
    img = Image.new("RGBA", (18, 22), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rectangle([2, 1, 15, 20], fill=WHITE)
    d.polygon([(11, 1), (15, 5), (11, 5)], fill=(160, 170, 200, 255))
    d.rectangle([4, 4, 9, 5], fill=RED)
    for y in (9, 12, 15, 18):
        d.line([(4, y), (13, y)], fill=LIGHT)
    outline(img).save(OUT / "paper.png")


def build_props():
    for name, painter in (("sign", paint_sign), ("desk", paint_desk), ("lab", paint_lab),
                          ("stage", paint_stage), ("billboard", paint_billboard),
                          ("library", paint_library), ("trophy", paint_trophy), ("tower", paint_tower)):
        save_prop(name, painter)
    paint_office_states()
    build_paper()


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    build_drone()
    build_sky()
    build_skylines()
    build_ground()
    build_props()


if __name__ == "__main__":
    main()
