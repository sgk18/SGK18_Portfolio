"""Paints the homepage landscape: a lakeside in Bengaluru, by day and at dusk.

Usage: python scripts/build_world_assets.py     (needs pillow and numpy)
Output goes to public/world/. Everything is drawn here; no outside art.
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "public" / "world"
W, H = 720, 420
HORIZON = 322  # where the lake meets the far bank
SHORE = 346  # where the meadow starts

DAY = {
    "sky": ["#4596dc", "#58a5e4", "#70b6ec", "#8cc7f1", "#abd7f4", "#cce6f3", "#eef0e4"],
    "cloud": ["#a9bfe2", "#c6d5ee", "#e2e9f6", "#f8f8fc", "#ffffff"],
    "far": ["#86a9d2", "#93b4d9", "#a2c0df"],
    "near": ["#4d7f8c", "#5a8f90", "#6ca192", "#84b496"],
    "city": ["#8a9fc4", "#a0b3d2", "#b9c8df", "#d2dcea"],
    "window": "#eef4fa",
    "stone": ["#a89a9c", "#cbbcb0", "#e6d9c6", "#f7eedd"],
    "bank": ["#1d4a40", "#286046", "#38784a", "#529251", "#76ad58", "#a0c766"],
    "water": ["#3f86bd", "#5ba0cf", "#80bbdf", "#aed7ea", "#e4f4f4"],
    "grass": ["#2c7440", "#3b8a45", "#50a14b", "#6db653", "#90ca5e", "#b9dc74"],
    "bloom": ["#9c3570", "#c24a89", "#e069a2", "#f28fbc", "#fbb9d4", "#ffe0ec"],
    "bark": ["#35263a", "#523b49", "#77595d", "#9c7a72"],
    "flower": ["#ffffff", "#ffe27a", "#f28fbc"],
}
DUSK = {
    "sky": ["#2a2352", "#432c6a", "#6a3a7d", "#9d4a83", "#d0647f", "#f0906f", "#fdc47a"],
    "cloud": ["#5d3a78", "#8c4a80", "#c26484", "#ec8d84", "#fcbc8f"],
    "far": ["#7a4a82", "#875086", "#965887"],
    "near": ["#37305f", "#423768", "#4f4072", "#61497a"],
    "city": ["#3a305f", "#46386a", "#554375", "#6b5080"],
    "window": "#ffd685",
    "stone": ["#4d3a68", "#6d4c76", "#98627f", "#c98482"],
    "bank": ["#15183a", "#1d2146", "#282c52", "#363a5e", "#4c4a68", "#6d5e72"],
    "water": ["#3a2f66", "#5f3f7a", "#985581", "#dc7c7b", "#fdc684"],
    "grass": ["#1a2642", "#22324c", "#2d4356", "#3d575e", "#576f64", "#80876a"],
    "bloom": ["#3f1c50", "#632864", "#8c3b76", "#b75484", "#df7c8f", "#fab09b"],
    "bark": ["#1a1433", "#2a1e42", "#432d54", "#6a4465"],
    "flower": ["#e8c9d8", "#fdc47a", "#df7c8f"],
}

BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - 0.47


def rgb(color):
    return tuple(int(color[i : i + 2], 16) for i in (1, 3, 5))


def noise(h, w, sx, sy, seed, octaves=4):
    """Smooth random field from 0 to 1. sx and sy are the size of the biggest shapes."""
    rng, total, weight = np.random.default_rng(seed), np.zeros((h, w)), 0
    for o in range(octaves):
        gh, gw = max(2, int(h / sy * 2**o) + 2), max(2, int(w / sx * 2**o) + 2)
        grid = Image.fromarray((rng.random((gh, gw)) * 255).astype(np.uint8))
        total += np.asarray(grid.resize((w, h), Image.BICUBIC), dtype=float) / 255 * 0.5**o
        weight += 0.5**o
    total /= weight
    return (total - total.min()) / (total.max() - total.min() + 1e-9)


def ridge(w, scale, seed, octaves=5):
    return noise(4, w, scale, 4, seed, octaves)[1]


def shade(value, colors, dither=0.8):
    """Turns a 0-1 field into ramp colours with ordered dithering."""
    h, w = value.shape
    pattern = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]
    index = np.clip(np.floor(value * len(colors) + pattern * dither), 0, len(colors) - 1).astype(int)
    return np.array([rgb(c) for c in colors], dtype=np.uint8)[index]


def paint(img, mask, color):
    img[mask, :3] = color[mask] if isinstance(color, np.ndarray) else rgb(color)
    img[mask, 3] = 255


def foliage(img, blobs, colors, seed, rough=2.2, bias=0.0):
    """Leaf clumps lit from the upper left. Blobs are (x, y, radius)."""
    h, w = img.shape[:2]
    fine, soft = noise(h, w, 2.2, 2.2, seed, 1), noise(h, w, 7, 6, seed + 1, 2)
    top, bottom = min(b[1] for b in blobs), max(b[1] for b in blobs) + 1
    for x, y, r in sorted(blobs, key=lambda b: -b[1]):
        x0, x1, y0, y1 = (int(max(0, x - r - 4)), int(min(w, x + r + 5)), int(max(0, y - r - 4)), int(min(h, y + r + 5)))
        if x0 >= x1 or y0 >= y1:
            continue
        yy, xx = np.mgrid[y0:y1, x0:x1]
        dx, dy = (xx - x) / r, (yy - y) / (r * 0.82)
        f, s = fine[y0:y1, x0:x1], soft[y0:y1, x0:x1]
        mask = np.sqrt(dx**2 + dy**2) + (f - 0.5) * rough / r * 1.6 + (s - 0.5) * 0.35 < 1
        light = 0.5 - dx * 0.2 - dy * 0.36 + (f - 0.5) * 0.42 + (s - 0.5) * 0.2
        light += 0.14 - 0.26 * (y - top) / (bottom - top) + bias
        paint(img[y0:y1, x0:x1], mask, shade(np.clip(light, 0, 0.999), colors, 0.5))


def cloud(w, h, colors, seed):
    rng = np.random.default_rng(seed)
    img = np.zeros((h, w, 4), dtype=np.uint8)
    yy, xx = np.mgrid[0:h, 0:w]
    base, field, light = h - 5, np.zeros((h, w), bool), np.zeros((h, w))
    puffs = []
    for _ in range(int(w / 5)):
        t = rng.random()
        room = np.sin(np.pi * t) ** 0.8
        r = 3 + room * h * (0.12 + 0.2 * rng.random())
        puffs.append((8 + t * (w - 16), base - r * 0.5 - room * rng.random() * (h * 0.52), r))
    for x, y, r in sorted(puffs, key=lambda p: p[1]):
        d = ((xx - x) / r) ** 2 + ((yy - y) / (r * 0.85)) ** 2
        mask = d < 1
        value = 0.68 - (xx - x) / r * 0.2 - (yy - y) / r * 0.42
        light = np.where(mask, value, light)
        field |= mask
    field &= yy < base + (noise(h, w, 14, 6, seed, 2) - 0.5) * 5
    light -= np.clip((yy - h * 0.62) / h, 0, 1) * 0.9
    light += (noise(h, w, 9, 5, seed + 3, 2) - 0.5) * 0.25
    paint(img, field, shade(np.clip(light, 0, 0.999), colors, 0.55))
    return img


def sky(p):
    t = np.linspace(0, 1, H)[:, None] ** 1.05 * (H / HORIZON)
    field = np.repeat(np.clip(t, 0, 0.999), W, 1) + (noise(H, W, 240, 30, 5, 2) - 0.5) * 0.05
    img = np.zeros((H, W, 4), dtype=np.uint8)
    paint(img, np.ones((H, W), bool), shade(np.clip(field, 0, 0.999), p["sky"], 1.0))
    return img


def blend(a, b, amount):
    return "#%02x%02x%02x" % tuple(round(u + (v - u) * amount) for u, v in zip(rgb(a), rgb(b)))


def dome(draw, cx, base, r, height, colors, gold):
    """A bulbous ribbed dome on a lotus ring, lit from the left. Returns the tip's y."""
    dark, mid, light, top = colors
    for i in range(height):
        t = (i + 0.5) / height
        half = r * (1.06 if 0.1 < t < 0.4 else 1.0) * np.sqrt(max(0, 1 - max(0, (t - 0.25) / 0.75) ** 2.3))
        half = max(0, round(half))
        for x in range(-half, half + 1):
            u = x / max(1, r)
            color = top if -0.72 < u < -0.3 else light if u < 0.2 else mid if u < 0.72 else dark
            if r > 8 and half > 3 and abs((u * 3.2) % 1 - 0.5) < 0.13 and i % 5:
                color = {top: light, light: mid, mid: dark, dark: dark}[color]
            draw.point((cx + x, base - 1 - i), fill=color)
    draw.line([(cx - r - 1, base), (cx + r + 1, base)], fill=top)
    tip = base - height - max(3, r // 2)
    draw.line([(cx, tip), (cx, base - height)], fill=gold)
    if r > 8:
        # Lotus petals, then a round pot under the spire
        draw.line([(cx - 3, base - height), (cx + 3, base - height)], fill=gold)
        draw.rectangle([cx - 1, base - height - 3, cx + 1, base - height - 1], fill=gold)
    return tip


def vidhana(draw, cx, base, p, night):
    """Vidhana Soudha, the domed granite legislature of Bengaluru."""
    stone = p["stone"]
    dark, mid, light, top = stone
    deep = blend(dark, "#1c1840" if night else "#4d4a72", 0.55 if night else 0.7)
    glass = p["window"] if night else deep
    gold = "#ffd98a" if night else "#d9a441"
    lamps = np.random.default_rng(5)

    def box(a, b, c, d, color):
        """Columns a to c, rows b down to d, counted up from the ground."""
        draw.rectangle([cx + a, base - b, cx + c, base - d], fill=color)

    def ledge(a, c, y):
        """A sunshade: a bright lip with its shadow under it."""
        box(a, y, c, y, top)
        box(a + 1, y - 1, c - 1, y - 1, dark)

    def arch(x, y, tall):
        """An arched window two pixels wide."""
        lit = night and lamps.random() < 0.6
        box(x, y + tall - 1, x + 1, y, glass if lit else deep)
        box(x, y + tall, x + 1, y + tall, mid)

    # Wings, three floors each
    for side in (-1, 1):
        a, c = sorted((side * 23, side * 65))
        box(a, 28, c, 3, light if side < 0 else blend(light, mid, 0.45))
        for floor in (4, 12, 20):
            for i in range(10):
                arch(a + 2 + i * 4, floor + 1, 4)
            ledge(a, c, floor + 7)
        box(a, 29, c, 29, light)
        for i in range(a, c, 3):
            box(i, 30, i, 30, light)

        # Corner tower with a kiosk and dome
        t = side * 72
        box(t - 9, 34, t + 9, 3, light)
        box(t - 9, 34, t - 8, 3, top)
        box(t + 7, 34, t + 9, 3, mid)
        for floor in (4, 13, 22):
            for x in (-5, -1, 3):
                arch(t + x, floor + 1, 5)
            ledge(t - 10, t + 10, floor + 8)
        ledge(t - 11, t + 11, 35)
        box(t - 6, 40, t + 6, 36, light)
        for x in (-4, -1, 2):
            box(t + x, 39, t + x + 1, 37, deep)
        ledge(t - 7, t + 7, 41)
        dome(draw, cx + t, base - 42, 5, 7, stone, gold)

    # Central block and its tall portico
    box(-25, 38, 25, 3, light)
    box(-25, 38, -24, 3, top)
    box(23, 38, 25, 3, mid)
    box(-21, 30, 21, 7, deep)
    if night:
        box(-21, 13, 21, 7, blend(deep, p["window"], 0.45))
        box(-21, 9, 21, 7, blend(deep, p["window"], 0.75))
    for i in range(-21, 21, 6):
        box(i, 30, i + 2, 7, light)
        box(i, 30, i, 7, top)
        box(i + 2, 30, i + 2, 7, mid)
        box(i, 30, i + 2, 30, top)
    box(-22, 33, 22, 31, light)
    ledge(-27, 27, 34)
    for i in range(-22, 23, 4):
        box(i, 37, i + 1, 36, mid)
    ledge(-27, 27, 39)

    # Attic, small side domes, drum and the great dome
    for t in (-21, 21):
        box(t - 3, 43, t + 3, 40, light)
        box(t - 1, 42, t + 1, 40, deep)
        dome(draw, cx + t, base - 44, 3, 5, stone, gold)
    box(-15, 45, 15, 40, light)
    box(13, 45, 15, 40, mid)
    for i in range(-12, 12, 4):
        arch(i, 41, 3)
    ledge(-16, 16, 46)
    box(-11, 53, 11, 47, light)
    for i in range(-10, 11, 4):
        box(i, 51, i + 1, 48, glass if night else deep)
    box(9, 53, 11, 47, mid)
    ledge(-13, 13, 54)
    dome(draw, cx, base - 55, 11, 15, stone, gold)

    # Plinth and the wide front steps
    box(-83, 2, 83, 0, mid)
    box(-83, 3, 83, 3, top)
    for i in range(7):
        box(-22 - i // 2, 6 - i, 22 + i // 2, 6 - i, top if i % 2 == 0 else mid)


def tower(draw, x, w, top, body, p, lamps, night, style):
    """One city building: lit left edge, shaded right side, ordered windows."""
    pale = blend(body, p["city"][3], 0.55)
    shadow = blend(body, p["city"][0], 0.6) if body != p["city"][0] else blend(body, p["bank"][0], 0.18)
    pane = blend(body, p["bank"][0], 0.2 if not night else 0.3)
    draw.rectangle([x, top, x + w, HORIZON], fill=body)
    side = max(2, w // 4)
    draw.rectangle([x + w - side + 1, top, x + w, HORIZON], fill=shadow)
    draw.line([(x, top), (x, HORIZON)], fill=pale)
    draw.line([(x, top), (x + w, top)], fill=pale)
    right = x + w - side - 1
    if style == 0:  # office floors in long bands of glass
        for y in range(top + 3, HORIZON - 3, 3):
            draw.line([(x + 2, y), (right, y)], fill=pane)
    elif style == 1:  # flats with paired windows
        for y in range(top + 3, HORIZON - 3, 4):
            for wx in range(x + 2, right, 3):
                draw.line([(wx, y), (wx, y + 1)], fill=pane)
    else:  # glass tower with vertical fins
        for wx in range(x + 2, right + 1, 2):
            draw.line([(wx, top + 3), (wx, HORIZON)], fill=pane)
    step = 3 if style != 1 else 4
    for y in range(top + 3, HORIZON - 3, step):
        for wx in range(x + 2, right, 3 if style != 2 else 2):
            if lamps.random() < (0.36 if night else 0.13):
                draw.point((wx, y), fill=p["window"])


def city(img, p, night, landmark):
    rng, lamps = np.random.default_rng(23), np.random.default_rng(22)
    layer = Image.fromarray(img)
    draw = ImageDraw.Draw(layer)
    for color, low, high in [(2, 16, 62), (1, 12, 46), (0, 9, 28)]:
        x = -6
        while x < W:
            w = int(rng.integers(10, 20))
            # Towers stand back from the landmark on both sides
            away = abs(x + w / 2 - landmark)
            tall = np.exp(-(((away - 170) / 62) ** 2)) + 0.25 * (away > 250)
            h = int(low + (high - low) * min(1, 0.1 + 0.9 * tall) * rng.uniform(0.5, 1))
            top, body, style = HORIZON - h - 4, p["city"][color], int(rng.integers(0, 3))
            if h > 30 and w > 11:
                kind = rng.integers(0, 4)
                if kind == 0:  # stepped crown
                    tower(draw, x + 2, w - 4, top - 5, body, p, lamps, night, style)
                    tower(draw, x + 4, w - 8, top - 9, body, p, lamps, night, style)
                    draw.line([(x + w // 2, top - 16), (x + w // 2, top - 10)], fill=body)
                elif kind == 1:  # mast
                    draw.rectangle([x + 3, top - 3, x + w - 4, top], fill=body)
                    draw.line([(x + 5, top - 9), (x + 5, top - 3)], fill=body)
                elif kind == 2:  # slanted roof
                    draw.polygon([(x, top), (x + w, top), (x, top - 7)], fill=body)
                    draw.line([(x, top - 7), (x + w, top)], fill=blend(body, p["city"][3], 0.55))
                else:  # water tank
                    draw.rectangle([x + 3, top - 4, x + 7, top - 2], fill=body)
                    draw.point([(x + 3, top - 1), (x + 7, top - 1)], fill=body)
            tower(draw, x, w, top, body, p, lamps, night, style)
            x += w + int(rng.integers(-2, 4))
    vidhana(draw, landmark, HORIZON - 3, p, night)
    return np.array(layer)


def land(p, night, landmark):
    """Hills, city, lake and meadow in one layer with a clear sky."""
    img = np.zeros((H, W, 4), dtype=np.uint8)
    yy, xx = np.mgrid[0:H, 0:W]
    grain = noise(H, W, 6, 4, 8, 2)

    far = 268 - ridge(W, 260, 3) * 40
    paint(img, (yy > far) & (yy < HORIZON), shade(np.clip(0.75 - (yy - far) / 90 + (grain - 0.5) * 0.3, 0, 0.99), p["far"]))
    near = 296 - ridge(W, 170, 14) * 34 - 14 * np.exp(-(((np.arange(W) - 90) / 120) ** 2))
    slope = np.gradient(near)[None, :]
    lit = 0.62 - (yy - near) / 80 + slope * 0.5 + (grain - 0.5) * 0.6
    paint(img, (yy > near) & (yy < HORIZON), shade(np.clip(lit, 0, 0.99), p["near"]))
    img = city(img, p, night, landmark)

    rng = np.random.default_rng(4)
    trees = []
    for x in range(-4, W + 6, 5):
        if abs(x - landmark) < 90:
            continue
        r = rng.uniform(3.5, 8)
        trees.append((x + rng.uniform(-2, 2), HORIZON - r * 0.55 - rng.uniform(0, 3), r))
    foliage(img, trees, p["bank"], 30)
    # A clipped hedge on each side of the front steps
    for side in (-1, 1):
        for x in range(30, 88, 4):
            foliage(img, [(landmark + side * x, HORIZON - 3, 2.6)], p["bank"], 300 + x, rough=1.2, bias=0.1)
    for x in (landmark - 256, landmark - 112, landmark - 96, landmark + 100, landmark + 238):
        r = rng.uniform(6, 8)
        foliage(img, [(x, HORIZON - 9, r), (x + 5, HORIZON - 6, r - 1.5), (x - 5, HORIZON - 6, r - 2)], p["bloom"], 40 + x)
    paint(img, (yy >= HORIZON - 2) & (yy < HORIZON), p["bank"][0])

    # The lake mirrors what stands above it, broken up by ripples
    depth = SHORE + 8 - HORIZON
    for i in range(depth):
        y = HORIZON + i
        ripple = int(round(np.sin(i * 1.7) * (0.6 + i * 0.09)))
        source = np.roll(img[max(0, HORIZON - 3 - int(i * 1.9))], ripple, axis=0)
        glow = 0.92 - i / depth * 0.75 + (noise(1, W, 40, 1, 60 + i, 3)[0] - 0.5) * 0.35
        water = shade(np.clip(glow, 0, 0.99)[None, :], p["water"], 0.4)[0].astype(float)
        mix = np.where(source[:, 3:4] > 0, 0.45, 0.0)
        img[y, :, :3] = water * (1 - mix) + source[:, :3] * mix
        img[y, :, 3] = 255
        glint = noise(1, W, 16, 1, 90 + i, 2)[0] > 0.86
        img[y, glint, :3] = rgb(p["water"][-1])

    # Meadow: strokes get longer and taller toward the viewer
    edge = SHORE + (ridge(W, 200, 9) - 0.5) * 9 + (ridge(W, 9, 10, 2) - 0.5) * 3
    near_t = np.clip((yy - SHORE) / (H - SHORE), 0, 1)
    back, front = noise(H, W, 26, 2.5, 11, 3), noise(H, W, 9, 7, 12, 3)
    rolling = noise(H, W, 220, 26, 13, 2)
    value = 0.7 - near_t * 0.34 + (back * (1 - near_t) + front * near_t - 0.5) * 0.75 + (rolling - 0.5) * 0.5
    meadow = yy > edge
    paint(img, meadow, shade(np.clip(value, 0, 0.999), p["grass"], 0.7))
    paint(img, (yy > edge - 1) & (yy <= edge + 1), p["grass"][0])

    for _ in range(900):
        y = int(SHORE + 6 + (H - SHORE - 8) * rng.random() ** 0.8)
        x, t = int(rng.integers(1, W - 2)), (y - SHORE) / (H - SHORE)
        blade = int(1 + t * 4)
        color = p["grass"][int(rng.integers(0, 2) if rng.random() < 0.55 else rng.integers(4, 6))]
        img[max(0, y - blade) : y, x] = (*rgb(color), 255)
    for _ in range(330):
        y = int(SHORE + 8 + (H - SHORE - 12) * rng.random() ** 0.7)
        x, t = int(rng.integers(2, W - 3)), (y - SHORE) / (H - SHORE)
        color = (*rgb(p["flower"][int(rng.choice([0, 0, 1, 2, 2, 2]))]), 255)
        img[y, x] = color
        if t > 0.45:
            img[y, x + 1] = color
        if t > 0.7:
            img[y - 1, x] = img[y + 1 if y + 1 < H else y, x] = img[y, x - 1] = color
            img[y, x] = (*rgb(p["flower"][1]), 255)
    return img


def tree(p, seed, w=420, h=330):
    """A tabebuia in bloom, close to the viewer."""
    rng = np.random.default_rng(seed)
    img = np.zeros((h, w, 4), dtype=np.uint8)
    grain = noise(h, w, 3, 9, seed, 2)
    yy, xx = np.mgrid[0:h, 0:w]
    tips = []

    def limb(x, y, angle, length, width, level):
        steps = int(length)
        for s in range(steps):
            angle += rng.normal(0, 0.035)
            x, y = x + np.cos(angle), y - np.sin(angle)
            r = max(0.7, width * (1 - 0.45 * s / steps))
            x0, x1, y0, y1 = int(max(0, x - r - 1)), int(min(w, x + r + 2)), int(max(0, y - r - 1)), int(min(h, y + r + 2))
            if x0 >= x1 or y0 >= y1:
                continue
            dx = (xx[y0:y1, x0:x1] - x) / r
            mask = dx**2 + ((yy[y0:y1, x0:x1] - y) / r) ** 2 <= 1
            tone = 0.5 - dx * 0.38 + (grain[y0:y1, x0:x1] - 0.5) * 0.6
            paint(img[y0:y1, x0:x1], mask, shade(np.clip(tone, 0, 0.99), p["bark"], 0.4))
        if level >= 1:
            tips.append((x, y))
        if level < 4:
            for side in (-1, 1) if level else (-1.25, -0.4, 0.4, 1.25):
                turn = side * rng.uniform(0.4, 0.62)
                # Branches level off instead of drooping
                aim = np.clip(angle + turn, 0.12, np.pi - 0.12)
                limb(x, y, aim, length * rng.uniform(0.62, 0.78), width * 0.55, level + 1)

    limb(w * 0.5, h - 3, np.pi / 2, 97, 9, 0)
    wood = img.copy()
    back = [(x + rng.normal(0, 9), y + rng.normal(4, 7), rng.uniform(9, 17)) for x, y in tips]
    foliage(img, back, p["bloom"][:4], seed + 1, bias=-0.12)
    # Let some branches show through the blossom
    show = (wood[..., 3] > 0) & (noise(h, w, 26, 26, seed + 2, 2) > 0.5)
    img[show] = wood[show]
    front = [(x + rng.normal(0, 11), y + rng.normal(-5, 8), rng.uniform(5, 11)) for x, y in tips]
    foliage(img, front, p["bloom"], seed + 3, bias=0.04)
    return img


def boat(p, night):
    """A sloop sailing right with its reflection. Four frames side by side."""
    w, h, line = 44, 48, 38  # line is where the hull meets the water
    if night:
        hull = ["#5a2c5c", "#40204f", "#2a1840"]
        rail, sail, wood, flag = "#f0a08a", ["#ffd0a0", "#f2a088", "#c97083", "#96517c"], "#1f1436", "#ffd685"
    else:
        hull = ["#d4574c", "#b23f45", "#812f41"]
        rail, sail, wood, flag = "#fff4e2", ["#ffffff", "#fbf1e2", "#e9d6cb", "#cdb3b6"], "#5a3440", "#e069a2"
    sheet = np.zeros((h, w * 4, 4), dtype=np.uint8)
    for frame in range(4):
        layer = Image.new("RGBA", (w, h))
        draw = ImageDraw.Draw(layer)
        mast = 20
        # Mainsail behind the mast, its free edge bowed by the wind
        for y in range(5, 28):
            t = (y - 5) / 22
            half = round(15 * t**0.72)
            for i in range(1, half + 1):
                u = i / 15
                tone = 1 if u < 0.3 else 0 if u < 0.62 else 1 if u < 0.82 else 2
                draw.point((mast - i, y), fill=sail[tone])
            draw.point((mast - max(1, half), y), fill=sail[3])
        for y, reach in ((12, 5), (18, 7), (23, 9)):  # battens
            edge = round(15 * ((y - 5) / 22) ** 0.72)
            draw.line([(mast - edge, y), (mast - edge + reach // 2, y)], fill=sail[3])
        # Jib in front, hollow along the edge nearest the mast
        for y in range(8, 28):
            t = (y - 8) / 19
            start, end = 2 + round(2.4 * np.sin(np.pi * t)), 2 + round(17 * t)
            for i in range(start, end + 1):
                u = (i - start) / max(1, end - start)
                draw.point((mast + i, y), fill=sail[2 if u < 0.28 else 1 if u < 0.6 else 0])
        draw.line([(mast + 1, 5), (mast + 20, 28)], fill=wood if night else sail[3])
        draw.line([(mast, 2), (mast, 31)], fill=wood)
        draw.line([(mast - 16, 28), (mast, 28)], fill=wood)
        # Pennant
        for i in range(1, 7):
            dy = round(np.sin(i * 0.9 - frame * np.pi / 2) * 0.9)
            draw.line([(mast - i, 2 + dy), (mast - i, 2 + dy + (1 if i < 5 else 0))], fill=flag)
        # Cabin
        draw.rectangle([13, 29, 24, 31], fill=rail)
        draw.line([(12, 29), (25, 29)], fill=sail[2])
        for x in (15, 18, 21):
            draw.point((x, 30), fill=p["window"] if night else "#3f6f93")
        # Hull: high bow, tucked stern
        for y in range(30, line + 1):
            t = (y - 30) / (line - 30)
            a = round(4 + 5 * t**1.6)
            b = round(41 - 9 * t**0.85)
            for x in range(a, b + 1):
                sheer = 32 - round(2.2 * max(0, (x - 22) / 19) ** 1.6)
                if y < sheer:
                    continue
                if y == sheer:
                    color = rail
                elif y >= line - 1:
                    color = hull[2]
                else:
                    color = hull[0] if y <= 34 else hull[1]
                draw.point((x, y), fill=color)
        cell = np.array(layer)
        # Mirror image, broken into streaks that shift each frame
        for i in range(1, h - line):
            source = cell[max(0, line - round(i * 2.6))].copy()
            shift = round(np.sin(i * 1.9 + frame * np.pi / 2) * (0.5 + i * 0.22))
            source = np.roll(source, shift, axis=0)
            gaps = (np.arange(w) * 3 + i * 7 + frame * 5) % 11 < i * 0.55
            source[gaps, 3] = 0
            source[:, 3] = (source[:, 3] * max(0, 0.62 - i * 0.055)).astype(np.uint8)
            cell[line + i] = source
        # Foam at the bow and stern
        foam = (*rgb(p["water"][-1]), 230)
        for x in (33, 34, 35 + frame % 2, 6 - frame % 2, 7, 8):
            cell[line, x] = foam
        sheet[:, frame * w : (frame + 1) * w] = cell
    return sheet


def far_boat(p, night):
    """A small sail near the other bank, heading left."""
    w, h = 16, 18
    sail, shadow = ("#f6b295", "#b9667f") if night else ("#fffdf6", "#dfcfd0")
    hull = "#2a1840" if night else "#7d3a48"
    img = Image.new("RGBA", (w, h))
    draw = ImageDraw.Draw(img)
    for y in range(1, 11):
        draw.line([(8, y), (8 + round(5 * (y / 10) ** 0.75), y)], fill=sail)
        draw.point((8 + round(5 * (y / 10) ** 0.75), y), fill=shadow)
        if y > 2:
            draw.line([(7 - round(5 * (y - 2) / 8), y), (6, y)], fill=shadow)
    draw.line([(7, 0), (7, 11)], fill=hull)
    draw.line([(1, 12), (14, 12)], fill=sail)
    draw.line([(2, 13), (13, 13)], fill=hull)
    draw.line([(4, 14), (12, 14)], fill=hull)
    out = np.array(img)
    for i, alpha in ((15, 0.45), (16, 0.3), (17, 0.18)):
        out[i] = out[12 - (i - 14) * 3]
        out[i, :, 3] = (out[i, :, 3] * alpha).astype(np.uint8)
    return out


def save(img, name):
    im = Image.fromarray(img, "RGBA")
    im.save(OUT / f"{name}.png", optimize=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, p in (("day", DAY), ("dusk", DUSK)):
        save(sky(p), f"{name}-sky")
        # The dusk landmark stands left of the contact form
        save(land(p, name == "dusk", 262 if name == "dusk" else 394), f"{name}-land")
        save(tree(p, 19), f"{name}-tree")
        save(boat(p, name == "dusk"), f"{name}-boat")
        save(far_boat(p, name == "dusk"), f"{name}-boat-far")
        for i, (cw, ch) in enumerate([(150, 52), (96, 34), (60, 20)]):
            save(cloud(cw, ch, p["cloud"], 50 + i), f"{name}-cloud-{i}")


if __name__ == "__main__":
    main()
