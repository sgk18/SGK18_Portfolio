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


def vidhana(draw, x, base, p):
    """A small domed assembly building on the far bank."""
    dark, mid, light, top = p["stone"]
    box = lambda a, b, c, d, color: draw.rectangle([x + a, base - b, x + c, base - d], fill=color)
    box(-46, 16, 46, 0, mid)
    box(-46, 17, 46, 16, light)
    for wing in (-46, 34):
        box(wing, 21, wing + 12, 0, light)
        box(wing - 1, 22, wing + 13, 21, top)
        draw.pieslice([x + wing + 2, base - 28, x + wing + 10, base - 18], 180, 360, fill=mid)
        draw.line([(x + wing + 6, base - 31), (x + wing + 6, base - 28)], fill=dark)
    for i in range(-31, 33, 4):
        if abs(i) > 13:
            box(i, 12, i + 1, 8, dark)
            box(i, 5, i + 1, 1, dark)
    box(-14, 24, 14, 0, light)
    box(-15, 26, 15, 24, top)
    for i in range(-11, 13, 4):
        box(i, 21, i + 1, 3, dark)
    box(-8, 30, 8, 26, mid)
    draw.pieslice([x - 9, base - 42, x + 9, base - 20], 180, 360, fill=light)
    draw.pieslice([x - 7, base - 41, x + 1, base - 22], 180, 360, fill=top)
    box(-1, 45, 1, 41, mid)
    draw.line([(x, base - 50), (x, base - 45)], fill=dark)


def city(img, p, night):
    rng, lamps = np.random.default_rng(21), np.random.default_rng(22)
    layer = Image.fromarray(img)
    draw = ImageDraw.Draw(layer)
    for depth, (color, low, high) in enumerate([(2, 18, 58), (1, 14, 46), (0, 10, 32)]):
        x = -6
        while x < W:
            bw = int(rng.integers(8, 21))
            # Taller towers in two business districts, low roofs elsewhere
            centre = max(np.exp(-(((x - 190) / 70) ** 2)), np.exp(-(((x - 545) / 80) ** 2)))
            bh = int(low + (high - low) * (0.15 + 0.85 * centre) * rng.random() ** 0.6)
            top = HORIZON - bh - 4
            body, side = p["city"][color], p["city"][min(color + 1, 3)]
            draw.rectangle([x, top, x + bw, HORIZON], fill=body)
            draw.rectangle([x, top, x + max(1, bw // 5), HORIZON], fill=side)
            if bh > 34 and rng.random() < 0.6:
                draw.rectangle([x + 3, top - 4, x + bw - 3, top], fill=body)
                draw.line([(x + bw // 2, top - 10), (x + bw // 2, top - 4)], fill=body)
            for wy in range(top + 3, HORIZON - 4, 4):
                for wx in range(x + 3, x + bw - 1, 3):
                    if lamps.random() < (0.5 if night else 0.34):
                        draw.point((wx, wy), fill=p["window"] if lamps.random() < 0.7 else side)
            x += bw + int(rng.integers(-3, 5))
    vidhana(draw, 372, HORIZON - 5, p)
    return np.array(layer)


def land(p, night):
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
    img = city(img, p, night)

    rng = np.random.default_rng(4)
    trees = []
    for x in range(-4, W + 6, 5):
        if abs(x - 372) < 48 and rng.random() < 0.85:
            continue
        r = rng.uniform(3.5, 8)
        trees.append((x + rng.uniform(-2, 2), HORIZON - r * 0.55 - rng.uniform(0, 3), r))
    foliage(img, trees, p["bank"], 30)
    for x in (116, 262, 288, 470, 610):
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
    """A sailboat, two frames side by side."""
    hull, rim = ("#2a1a40", "#1a1433") if night else ("#7a3b4a", "#4a2338")
    sail, shadow = ("#f0a08a", "#a85a7c") if night else ("#fffaf0", "#e8cfc4")
    img = np.zeros((24, 56, 4), dtype=np.uint8)
    dot = lambda x, y, color: img.__setitem__((y, x), (*rgb(color), 255))
    for frame in (0, 1):
        o = frame * 28
        for y in range(5):
            for x in range(3 + y, 25 - y):
                dot(o + x, 17 + y, hull if y else rim)
        for y in range(15):
            dot(o + 13, 2 + y, rim)
            for x in range(1, 1 + int(y * 0.62)):
                dot(o + 13 + x + (1 if frame and x > 4 else 0), 2 + y, sail if x < max(2, y * 0.36) else shadow)
            for x in range(1, 1 + int(y * 0.42)):
                dot(o + 13 - x, 2 + y, shadow if x > y * 0.25 else sail)
    return img


def save(img, name):
    im = Image.fromarray(img, "RGBA")
    im.save(OUT / f"{name}.png", optimize=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, p in (("day", DAY), ("dusk", DUSK)):
        save(sky(p), f"{name}-sky")
        save(land(p, name == "dusk"), f"{name}-land")
        save(tree(p, 19), f"{name}-tree")
        save(boat(p, name == "dusk"), f"{name}-boat")
        for i, (cw, ch) in enumerate([(150, 52), (96, 34), (60, 20)]):
            save(cloud(cw, ch, p["cloud"], 50 + i), f"{name}-cloud-{i}")


if __name__ == "__main__":
    main()
