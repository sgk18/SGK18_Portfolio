// Draws the lakeside landscape on a small canvas that CSS enlarges, so every
// pixel stays square and moving things line up with the still art.

export type TimeOfDay = "day" | "dusk";

const W = 720;
const H = 420;
const HORIZON = 322;
const WATER_END = 339;
const PAPER = "#fff4f0";

const COLORS = {
  day: { top: "#4596dc", glint: "#ffffff", petals: ["#f28fbc", "#fbb9d4", "#e069a2"] },
  dusk: { top: "#2a2352", glint: "#fdc684", petals: ["#b75484", "#df7c8f", "#fab09b"] },
};

const FILES = ["sky", "land", "tree", "cloud-0", "cloud-1", "cloud-2", "boat"] as const;
type Art = Record<(typeof FILES)[number], HTMLImageElement>;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

export async function loadArt(time: TimeOfDay): Promise<Art> {
  const images = await Promise.all([
    ...FILES.map((file) => loadImage(`/world/${time}-${file}.png`)),
  ]);
  return Object.fromEntries(FILES.map((name, i) => [name, images[i]])) as Art;
}

/** Repeatable random number from 0 to 1. */
const hash = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const wrap = (value: number, size: number) => ((value % size) + size) % size;

export interface SceneSize {
  /** Canvas size in art pixels. */
  width: number;
  height: number;
  scale: number;
}

export function sceneSize(cssWidth: number, cssHeight: number): SceneSize {
  const byHeight = cssWidth < 640 ? 2 : Math.round(Math.min(cssHeight, 1000) / 290);
  const scale = Math.max(2, byHeight, Math.ceil(cssWidth / W));
  return { scale, width: Math.ceil(cssWidth / scale), height: Math.ceil(cssHeight / scale) };
}

export class Scene {
  private windows: [number, number][] = [];

  constructor(
    private ctx: CanvasRenderingContext2D,
    private art: Art,
    private time: TimeOfDay,
    private size: SceneSize,
  ) {
    if (time === "dusk") this.findWindows();
  }

  resize(size: SceneSize) {
    this.size = size;
  }

  /** Collects lit windows from the painting so some can switch off and on. */
  private findWindows() {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = HORIZON;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(this.art.land, 0, 0);
    const { data } = ctx.getImageData(0, 0, W, HORIZON);
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] === 255 && data[i + 1] === 214 && data[i + 2] === 133 && hash(i) < 0.4) {
        this.windows.push([(i / 4) % W, Math.floor(i / 4 / W)]);
      }
    }
  }

  /** t is in seconds. */
  draw(t: number) {
    const { ctx, art, time } = this;
    const { width, height } = this.size;
    const colors = COLORS[time];
    const ox = Math.round((width - W) / 2);
    const oy = height - H;

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = colors.top;
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(art.sky, ox, oy);

    const span = Math.max(width, 420) + 160;
    ([["cloud-0", 0.12, 150, 2.4], ["cloud-1", 0.62, 178, 1.7], ["cloud-2", 0.4, 214, 1.1]] as const).forEach(
      ([name, start, y, speed]) => {
        ctx.drawImage(art[name], Math.round(wrap(span * start + t * speed, span) - 155), oy + y);
      },
    );
    this.birds(t, oy);
    ctx.drawImage(art.land, ox, oy);
    this.lights(t, ox, oy);
    this.water(t, ox, oy);
    if (time === "day") this.butterflies(t);
    else this.fireflies(t);
    this.tree(t, oy);
    this.petals(t, oy);
    this.edges();
  }

  private birds(t: number, oy: number) {
    const { ctx } = this;
    const span = this.size.width + 240;
    ctx.fillStyle = this.time === "day" ? "#3c5a86" : "#2a1e42";
    for (let i = 0; i < 5; i++) {
      const x = Math.round(wrap(t * 13 + 60 - Math.abs(i - 2) * 9, span) - 60);
      const y = Math.round(oy + 200 + (i - 2) * 6 + Math.sin(t * 0.7 + i) * 3);
      const up = Math.floor(t * 5 + i * 0.7) % 2 === 0;
      ctx.fillRect(x, y, 2, 1);
      ctx.fillRect(x - 2, y + (up ? -1 : 1), 2, 1);
      ctx.fillRect(x + 2, y + (up ? -1 : 1), 2, 1);
      if (up) {
        ctx.fillRect(x - 3, y - 2, 1, 1);
        ctx.fillRect(x + 4, y - 2, 1, 1);
      }
    }
  }

  private lights(t: number, ox: number, oy: number) {
    this.ctx.fillStyle = "#46386a";
    this.windows.forEach(([x, y], i) => {
      if (hash(i + Math.floor(t * 0.25 + hash(i) * 9) * 31) < 0.45) this.ctx.fillRect(ox + x, oy + y, 1, 1);
    });
  }

  private water(t: number, ox: number, oy: number) {
    const { ctx, art } = this;
    for (let y = HORIZON + 1; y < WATER_END; y++) {
      const reach = 0.6 + (y - HORIZON) * 0.09;
      const shift = Math.round(Math.sin(t * 1.6 + y * 1.3) * reach);
      if (shift) ctx.drawImage(art.land, 2, y, W - 4, 1, ox + 2 + shift, oy + y, W - 4, 1);
    }
    ctx.fillStyle = COLORS[this.time].glint;
    for (let i = 0; i < 46; i++) {
      const beat = Math.floor(t * 2.2 + hash(i) * 10);
      if (hash(i * 7 + beat) > 0.45) continue;
      const x = Math.floor(hash(i * 3 + beat) * this.size.width);
      const y = HORIZON + 2 + Math.floor(hash(i * 5) * 15);
      ctx.fillRect(x, oy + y, 1 + Math.floor((y - HORIZON) / 5), 1);
    }
    const x = Math.round(wrap(t * 3.2 + this.size.width * 0.62, this.size.width + 60) - 30);
    const bob = Math.floor(t * 1.4) % 2;
    ctx.drawImage(art.boat, bob * 28, 0, 28, 24, x, oy + WATER_END - 24 - bob, 28, 24);
  }

  private butterflies(t: number) {
    const { ctx } = this;
    ["#ffffff", "#ffe27a", "#f28fbc"].forEach((color, i) => {
      const x = Math.round(this.size.width * (0.16 + i * 0.3) + Math.sin(t * 0.5 + i * 2) * 26 + Math.sin(t * 1.9 + i) * 6);
      const y = Math.round(this.size.height - 34 - i * 7 + Math.sin(t * 1.3 + i * 3) * 9);
      const open = Math.floor(t * 9 + i) % 2 === 0;
      ctx.fillStyle = color;
      ctx.fillRect(x - (open ? 2 : 1), y - 1, open ? 2 : 1, 2);
      ctx.fillRect(x + 1, y - 1, open ? 2 : 1, 2);
      ctx.fillStyle = "#35263a";
      ctx.fillRect(x, y - 1, 1, 3);
    });
  }

  private fireflies(t: number) {
    const { ctx } = this;
    for (let i = 0; i < 22; i++) {
      const glow = Math.sin(t * 1.4 + hash(i) * 20);
      if (glow < 0.1) continue;
      const x = Math.round(hash(i * 3) * this.size.width + Math.sin(t * 0.6 + i) * 9);
      const y = Math.round(this.size.height - 14 - hash(i * 9) * 72 + Math.cos(t * 0.8 + i) * 6);
      ctx.fillStyle = glow > 0.7 ? "rgba(255,214,133,.35)" : "rgba(255,214,133,.18)";
      ctx.fillRect(x - 1, y - 1, 3, 3);
      ctx.fillStyle = "#ffe9a8";
      ctx.fillRect(x, y, 1, 1);
    }
  }

  /** The trunk's x position. Phones only see the edge of the crown. */
  private trunkX() {
    const { width } = this.size;
    return width < 320 ? width + 84 : width * 0.86;
  }

  private tree(t: number, oy: number) {
    const image = this.art.tree;
    const left = Math.round(this.trunkX() - image.width / 2);
    const top = oy + H - 10 - image.height;
    const band = 5;
    for (let y = 0; y < image.height; y += band) {
      const height = 1 - y / image.height;
      const sway = Math.round((Math.sin(t * 0.9 + y * 0.012) + Math.sin(t * 2.1 + y * 0.03) * 0.35) * height * height * 4);
      drawBand(this.ctx, image, y, Math.min(band, image.height - y), left + sway, top + y);
    }
  }

  private petals(t: number, oy: number) {
    const { ctx } = this;
    const { width, height } = this.size;
    const colors = COLORS[this.time].petals;
    const top = oy + 130;
    const drop = height - top - 14;
    for (let i = 0; i < 30; i++) {
      const life = (t * (0.055 + hash(i) * 0.05) + hash(i * 2)) % 1;
      const start = this.trunkX() + (hash(i * 5) - 0.5) * 260;
      const x = Math.round(start - life * (50 + hash(i * 7) * width * 0.5) + Math.sin(t * 1.6 + i) * 7);
      const y = Math.round(top + life * drop);
      ctx.fillStyle = colors[i % 3];
      if (Math.floor(t * 4 + i) % 3) ctx.fillRect(x, y, 2, 1);
      else ctx.fillRect(x, y, 1, 2);
    }
  }

  /** Cuts the scene into the page with small grass-like steps. */
  private edges() {
    const { ctx } = this;
    const { width, height } = this.size;
    ctx.fillStyle = PAPER;
    for (let x = 0; x < width; x += 3) {
      const blade = 2 + Math.floor(hash(x + 11) * 5) + Math.floor(hash(Math.floor(x / 24)) * 4);
      if (this.time === "day") ctx.fillRect(x, height - blade, 3, blade);
      else ctx.fillRect(x, 0, 3, blade);
    }
  }
}

function drawBand(
  ctx: CanvasRenderingContext2D, image: HTMLImageElement, sy: number, h: number, x: number, y: number,
) {
  ctx.drawImage(image, 0, sy, image.width, h, x, y, image.width, h);
}
