// The lakeside landscape, split into layers so that only moving things are
// redrawn. Positions are in art pixels. The moving layer has a finer grid than
// the art, so things glide between art pixels instead of jumping.

export type TimeOfDay = "day" | "dusk";

const W = 720;
const H = 420;
const HORIZON = 322;
const WATER_END = 339;
/** Where the domed building stands in each painting. */
const LANDMARK = { day: 394, dusk: 262 };
const PAPER = "#fff4f0";
/** Height of the grass-like steps that cut the scene into the page. */
export const EDGE = 10;
/** Nothing moves higher than this above the bottom of the scene. */
const MOVING = 345;

const COLORS = {
  day: { top: "#4596dc", glint: "#ffffff", petals: ["#f28fbc", "#fbb9d4", "#e069a2"] },
  dusk: { top: "#2a2352", glint: "#fdc684", petals: ["#b75484", "#df7c8f", "#fab09b"] },
};

/** Start (share of the path), height, and speed in art pixels per second. */
export const CLOUDS = [
  { file: "cloud-0", width: 150, height: 52, start: 0.12, y: 150, speed: 3.4 },
  { file: "cloud-1", width: 96, height: 34, start: 0.62, y: 178, speed: 2.5 },
  { file: "cloud-2", width: 60, height: 20, start: 0.4, y: 214, speed: 1.7 },
] as const;

const FILES = ["sky", "land", "tree", "boat", "boat-far"] as const;
export type Art = Record<(typeof FILES)[number], HTMLImageElement>;

async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

export async function loadArt(time: TimeOfDay): Promise<Art> {
  const images = await Promise.all(FILES.map((file) => loadImage(`/world/${time}-${file}.png`)));
  return Object.fromEntries(FILES.map((name, i) => [name, images[i]])) as Art;
}

/** Repeatable random number from 0 to 1. */
const hash = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const wrap = (value: number, size: number) => ((value % size) + size) % size;

export interface SceneSize {
  /** Scene size in art pixels. */
  width: number;
  height: number;
  /** CSS pixels per art pixel. */
  scale: number;
  /** Canvas pixels per art pixel in the moving layer. */
  detail: number;
  /** Where the moving layer starts, in art pixels from the top. */
  movingTop: number;
}

export function sceneSize(cssWidth: number, cssHeight: number, dpr: number): SceneSize {
  const byHeight = cssWidth < 640 ? 2 : Math.round(Math.min(cssHeight, 1000) / 290);
  const scale = Math.max(2, byHeight, Math.ceil(cssWidth / W));
  const height = Math.ceil(cssHeight / scale);
  // Sharp screens get one canvas pixel per CSS pixel, which divides evenly
  const density = dpr / Math.max(1, Math.floor(dpr));
  return {
    scale,
    width: Math.ceil(cssWidth / scale),
    height,
    detail: Math.max(scale, Math.round(scale * density)),
    movingTop: Math.max(0, height - MOVING),
  };
}

/** Phones are too narrow for the whole painting, so they centre on the building. */
const left = (size: SceneSize, time: TimeOfDay) =>
  Math.round(size.width / 2 - (size.width < 320 ? LANDMARK[time] : W / 2));
const top = (size: SceneSize) => size.height - H;

export function paintSky(ctx: CanvasRenderingContext2D, art: Art, time: TimeOfDay, size: SceneSize) {
  ctx.fillStyle = COLORS[time].top;
  ctx.fillRect(0, 0, size.width, size.height);
  ctx.drawImage(art.sky, left(size, time), top(size));
}

export function paintLand(ctx: CanvasRenderingContext2D, art: Art, time: TimeOfDay, size: SceneSize) {
  ctx.clearRect(0, 0, size.width, size.height);
  ctx.drawImage(art.land, left(size, time), top(size));
}

export function paintEdge(ctx: CanvasRenderingContext2D, time: TimeOfDay, size: SceneSize) {
  ctx.clearRect(0, 0, size.width, EDGE);
  ctx.fillStyle = PAPER;
  for (let x = 0; x < size.width; x += 3) {
    const blade = 2 + Math.floor(hash(x + 11) * 5) + Math.floor(hash(Math.floor(x / 24)) * 4);
    ctx.fillRect(x, time === "day" ? EDGE - blade : 0, 3, blade);
  }
}

/** Where a cloud's path starts and ends, in art pixels. */
export function cloudPath(size: SceneSize) {
  const length = Math.max(size.width, 420) + 160;
  return { from: -155, to: length - 155, length, top: top(size) };
}

/** Lit windows in the painting, so some can switch off and on. */
function findWindows(land: HTMLImageElement): [number, number][] {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = HORIZON;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.drawImage(land, 0, 0);
  const { data } = ctx.getImageData(0, 0, W, HORIZON);
  const found: [number, number][] = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] === 255 && data[i + 1] === 214 && data[i + 2] === 133 && hash(i) < 0.4) {
      found.push([(i / 4) % W, Math.floor(i / 4 / W)]);
    }
  }
  return found;
}

/** Everything that moves in front of the painted land. */
export class MovingLayer {
  private windows: [number, number][];
  private dark: [number, number][] = [];
  private darkTick = -1;

  constructor(
    private ctx: CanvasRenderingContext2D,
    private art: Art,
    private time: TimeOfDay,
    public size: SceneSize,
  ) {
    this.windows = time === "dusk" ? findWindows(art.land) : [];
  }

  /** t is in seconds. */
  draw(t: number) {
    const { ctx, size } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.setTransform(size.detail, 0, 0, size.detail, 0, -size.movingTop * size.detail);
    ctx.imageSmoothingEnabled = false;

    const ox = left(size, this.time);
    const oy = top(size);
    this.birds(t, oy);
    this.lights(t, ox, oy);
    this.water(t, ox, oy);
    if (this.time === "day") this.butterflies(t);
    else this.fireflies(t);
    this.tree(t, oy);
    this.petals(t, oy);
    ctx.globalAlpha = 1;
  }

  /** Nearest canvas pixel, so edges stay sharp. */
  private snap(value: number) {
    return Math.round(value * this.size.detail) / this.size.detail;
  }

  private box(x: number, y: number, w: number, h: number) {
    this.ctx.fillRect(this.snap(x), this.snap(y), this.snap(w), this.snap(h));
  }

  private birds(t: number, oy: number) {
    const span = this.size.width + 240;
    this.ctx.fillStyle = this.time === "day" ? "#3c5a86" : "#2a1e42";
    for (let i = 0; i < 5; i++) {
      const x = wrap(t * 13 + 60 - Math.abs(i - 2) * 13, span) - 60;
      const y = oy + 200 + (i - 2) * 8 + Math.sin(t * 0.7 + i) * 3;
      const wing = Math.sin(t * 11 + i * 1.7);
      this.box(x, y, 2, 1);
      this.box(x - 2, y - wing * 0.8, 2, 1);
      this.box(x + 2, y - wing * 0.8, 2, 1);
      this.box(x - 3, y - wing * 1.7, 1, 1);
      this.box(x + 4, y - wing * 1.7, 1, 1);
    }
  }

  private lights(t: number, ox: number, oy: number) {
    const tick = Math.floor(t * 4);
    if (tick !== this.darkTick) {
      this.darkTick = tick;
      this.dark = this.windows.filter((_, i) => hash(i + Math.floor(t * 0.25 + hash(i) * 9) * 31) < 0.45);
    }
    this.ctx.fillStyle = "#46386a";
    for (const [x, y] of this.dark) this.ctx.fillRect(ox + x, oy + y, 1, 1);
  }

  private water(t: number, ox: number, oy: number) {
    const { ctx, art } = this;
    for (let y = HORIZON + 1; y < WATER_END; y++) {
      const reach = 0.6 + (y - HORIZON) * 0.09;
      const shift = this.snap(Math.sin(t * 1.6 + y * 1.3) * reach);
      ctx.drawImage(art.land, 2, y, W - 4, 1, ox + 2 + shift, oy + y, W - 4, 1);
    }
    ctx.fillStyle = COLORS[this.time].glint;
    for (let i = 0; i < 46; i++) {
      const life = t * 1.1 + hash(i) * 10;
      const beat = Math.floor(life);
      if (hash(i * 7 + beat) > 0.6) continue;
      const y = HORIZON + 2 + Math.floor(hash(i * 5) * 15);
      ctx.globalAlpha = Math.sin((life - beat) * Math.PI);
      ctx.fillRect(Math.floor(hash(i * 3 + beat) * this.size.width), oy + y, 1 + Math.floor((y - HORIZON) / 5), 1);
    }
    ctx.globalAlpha = 1;
    this.boats(t, oy);
  }

  private boats(t: number, oy: number) {
    const { ctx, art } = this;
    const { width } = this.size;
    const farX = width + 10 - wrap(t * 1.1 + width * (this.time === "day" ? 0.8 : 0.35), width + 40);
    ctx.drawImage(art["boat-far"], this.snap(farX), this.snap(oy + 327 - 14 + Math.sin(t * 1.3) * 0.3));
    // Four frames of 44x48: the pennant and the reflection move
    const x = wrap(t * 3.2 + width * (this.time === "day" ? 0.7 : 0.2), width + 60) - 50;
    const y = oy + 334 - 38 + Math.sin(t * 1.8) * 0.6;
    ctx.drawImage(art.boat, (Math.floor(t * 5) % 4) * 44, 0, 44, 48, this.snap(x), this.snap(y), 44, 48);
  }

  private butterflies(t: number) {
    ["#ffffff", "#ffe27a", "#f28fbc"].forEach((color, i) => {
      const x = this.size.width * (0.16 + i * 0.3) + Math.sin(t * 0.5 + i * 2) * 26 + Math.sin(t * 1.9 + i) * 6;
      const y = this.size.height - 34 - i * 7 + Math.sin(t * 1.3 + i * 3) * 9;
      const wing = 0.6 + Math.abs(Math.sin(t * 13 + i)) * 1.6;
      this.ctx.fillStyle = color;
      this.box(x - wing, y - 1, wing, 2);
      this.box(x + 1, y - 1, wing, 2);
      this.ctx.fillStyle = "#35263a";
      this.box(x, y - 1, 1, 3);
    });
  }

  private fireflies(t: number) {
    const { ctx } = this;
    for (let i = 0; i < 22; i++) {
      const glow = Math.sin(t * 1.4 + hash(i) * 20);
      if (glow <= 0) continue;
      const x = hash(i * 3) * this.size.width + Math.sin(t * 0.6 + i) * 9;
      const y = this.size.height - 14 - hash(i * 9) * 72 + Math.cos(t * 0.8 + i) * 6;
      ctx.fillStyle = "#ffd685";
      ctx.globalAlpha = glow * 0.35;
      this.box(x - 1, y - 1, 3, 3);
      ctx.fillStyle = "#ffe9a8";
      ctx.globalAlpha = glow;
      this.box(x, y, 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  /** The trunk's x position. Phones only see the edge of the crown. */
  private trunkX() {
    const { width } = this.size;
    return width < 320 ? width + 84 : width * 0.86;
  }

  private tree(t: number, oy: number) {
    const image = this.art.tree;
    const x = Math.round(this.trunkX() - image.width / 2);
    const y0 = oy + H - 10 - image.height;
    const band = 3;
    for (let y = 0; y < image.height; y += band) {
      const lift = 1 - y / image.height;
      const sway = (Math.sin(t * 0.9 + y * 0.012) + Math.sin(t * 2.1 + y * 0.03) * 0.35) * lift * lift * 4;
      this.ctx.drawImage(image, 0, y, image.width, band, this.snap(x + sway), y0 + y, image.width, band);
    }
  }

  private petals(t: number, oy: number) {
    const { width, height } = this.size;
    const colors = COLORS[this.time].petals;
    const from = oy + 130;
    const drop = height - from - 14;
    for (let i = 0; i < 30; i++) {
      const life = (t * (0.055 + hash(i) * 0.05) + hash(i * 2)) % 1;
      const start = this.trunkX() + (hash(i * 5) - 0.5) * 260;
      const spin = Math.sin(t * 5 + i * 2) * 0.5;
      this.ctx.fillStyle = colors[i % 3];
      this.ctx.globalAlpha = Math.min(1, life * 12, (1 - life) * 12);
      this.box(
        start - life * (50 + hash(i * 7) * width * 0.5) + Math.sin(t * 1.6 + i) * 7,
        from + life * drop, 1.5 + spin, 1.5 - spin,
      );
    }
  }
}
