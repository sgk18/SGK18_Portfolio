// Paints the animated "What I use" icons.
//   node scripts/build_skill_icons.mjs [preview.png]
// Each icon is a list of vector layers per frame. Layers are sampled onto a
// 40x40 grid, then shaded and outlined pixel by pixel.
import { mkdirSync } from "node:fs";
import sharp from "sharp";
import { logo } from "./skill_icon_paths.mjs";

const SIZE = 40, FRAMES = 48, OVER = 4;
const OUT = "public/sprites/stack";
const INK = "#231b3e";
const { sin, cos, PI, round, max, min, floor } = Math;

// ── Drawing helpers ─────────────────────────────────────────
/** A layer. Options: free (no outline), flat (no shading), warp (x => dy), cut (coverage needed). */
const layer = (color, svg, options = {}) => ({ color, svg, ...options });
const at = (x, y, svg) => `<g transform="translate(${round(x)} ${round(y)})">${svg}</g>`;
const turn = (degrees, x, y, svg) => `<g transform="rotate(${degrees} ${x} ${y})">${svg}</g>`;
const rect = (x, y, w, h, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const path = (d) => `<path fill-rule="evenodd" d="${d}"/>`;
const line = (d, width, cap = "round") => `<path d="${d}" fill="none" stroke="#000" stroke-width="${width}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
const clip = (region, svg) => `<clipPath id="c">${region}</clipPath><g clip-path="url(#c)">${svg}</g>`;
/** Chosen shapes of a logo, scaled to fit a square. */
const part = (mark, ids, x = 4, y = 4, size = 32, extra = "") => {
  const [bx, by, w, h] = mark.box;
  const d = (ids ?? mark.shapes.map((_, i) => i)).map((i) => mark.shapes[i]).join("");
  return `<path fill-rule="evenodd" ${extra} transform="translate(${x} ${y}) scale(${size / max(w, h)}) translate(${-bx} ${-by})" d="${d}"/>`;
};
/** 0 → 1 → 0 between start and start + length. */
const bump = (t, start, length) => (t > start && t < start + length ? sin(((t - start) / length) * PI) : 0);
const wave = (t, phase = 0) => sin((t + phase) * 2 * PI);
const HEX = "M20 2.5L35.2 11.2V28.8L20 37.5L4.8 28.8V11.2Z";
const drum = (x, y, w, h, e) => `<path d="M${x} ${y + e}a${w / 2} ${e} 0 0 1 ${w} 0v${h - 2 * e}a${w / 2} ${e} 0 0 1 ${-w} 0z"/>`;
const lid = (x, y, w, e) => `<ellipse cx="${x + w / 2}" cy="${y + e}" rx="${w / 2}" ry="${e}"/>`;
const gear = (cx, cy, r, teeth, angle) => {
  let svg = dot(cx, cy, r);
  for (let i = 0; i < teeth; i++) svg += turn(angle + (i * 360) / teeth, cx, cy, rect(cx - r * 0.24, cy - r * 1.36, r * 0.48, r * 0.7));
  return svg;
};
const plus = (x, y, s) => rect(x + s / 2 - 1, y, 2, s) + rect(x, y + s / 2 - 1, s, 2);

const m = Object.fromEntries(
  ["Typescript", "Javascript", "Python", "Dart", "Cplusplus", "Nextdotjs", "Flutter", "Capacitor", "Tailwindcss", "Framer", "Nodedotjs", "Express", "Supabase", "Prisma", "Mongodb", "Docker", "Firebase", "Resend", "Jsonwebtokens", "Git", "Github", "Vercel", "Google", "Oracle"]
    .map((name) => [name, logo("si", `Si${name}`)]),
);
m.Aws = logo("fa", "FaAws");

const letterTile = (mark, tile, ink) => (t) => [
  layer(tile, rect(3, 3, 34, 34, 3)),
  layer(ink, at(0, -5 * bump(t, 0.1, 0.3), part(mark, [1], 3, 3, 34)), { flat: true }),
  layer(ink, at(0, -5 * bump(t, 0.25, 0.3), part(mark, [2], 3, 3, 34)), { flat: true }),
];

// ── The icons ───────────────────────────────────────────────
const icons = {
  typescript: letterTile(m.Typescript, "#3178c6", "#ffffff"),
  javascript: letterTile(m.Javascript, "#f7df1e", INK),
  python: (t) => {
    const s = round(2 * bump(t, 0.1, 0.5));
    const blink = t > 0.8 && t < 0.92;
    return [
      layer("#3b7ab0", at(-s, -s, part(m.Python, [0]))),
      layer("#ffd343", at(s, s, part(m.Python, [2]))),
      ...(blink ? [] : [layer("#ffffff", at(-s, -s, rect(14, 7, 3, 3)), { flat: true }), layer(INK, at(s, s, rect(23, 30, 3, 3)), { flat: true })]),
    ];
  },
  java: (t) => {
    const steam = (x, p) => {
      let d = "";
      for (let y = 17; y >= 3; y--) d += `${d ? "L" : "M"}${x + 2.4 * sin(y * 0.55 + (t + p) * 2 * PI)} ${y}`;
      return line(d, 2.4);
    };
    return [
      layer("#e76f00", steam(14, 0) + steam(21, 0.35), { free: true, flat: true }),
      layer("#4c86ad", rect(4, 34, 27, 3, 1.5)),
      layer("#4c86ad", line("M27 23.5h3.5a3.5 3.5 0 0 1 0 7H26", 3)),
      layer("#5a9bc4", `<path d="M7 20h21v8a6 6 0 0 1-6 6h-9a6 6 0 0 1-6-6z"/>`),
      layer("#5b2e16", rect(9, 21, 17, 2), { flat: true }),
    ];
  },
  dart: (t) => {
    const f = round(3 * bump(t, 0.2, 0.4));
    return [
      layer("#29b6f6", at(f, -f, part(m.Dart, [0]))),
      layer("#0175c2", at(f, -f, part(m.Dart, [1]))),
      layer("#7fe0d4", at(f, -f, part(m.Dart, [2]))),
      ...(f > 1 ? [layer("#29b6f6", line("M3 37l4-4M9 38l3-3M2 31l3-3", 1.6), { free: true, flat: true })] : []),
    ];
  },
  sql: (t) => {
    const row = floor(t * 4);
    return [
      layer("#3f7fd0", drum(6, 3, 28, 34, 5)),
      layer("#9fcaf5", lid(6, 3, 28, 5)),
      layer("#1f4d8f", line("M6 18c0 6.5 28 6.5 28 0M6 27c0 6.5 28 6.5 28 0", 1.6, "butt"), { flat: true }),
      ...[0, 1, 2].map((i) => layer(row === i ? "#fff3a8" : "#bcd9f7", rect(10, 15 + i * 9 - (i === 2 ? 1 : 0), row === i ? 11 : 4, 2), { flat: true })),
    ];
  },
  plsql: (t) => {
    const typed = min(1, t * 1.5) * 34;
    const rows = [[8, 14, 10, "#ff9d8a"], [11, 19, 15, "#ffe08a"], [11, 24, 9, "#9fe3c0"], [8, 29, 7, "#ff9d8a"]];
    let left = typed;
    return [
      layer("#2d2550", rect(3, 4, 34, 32, 3)),
      layer("#c74634", `<path d="M3 11V7a3 3 0 0 1 3-3h28a3 3 0 0 1 3 3v4z"/>`),
      layer("#ffffff", rect(6, 7, 2, 2) + rect(10, 7, 2, 2) + rect(14, 7, 2, 2), { flat: true }),
      ...rows.flatMap(([x, y, w, color]) => {
        const shown = floor(max(0, min(w, left)));
        const caret = left > 0 && left < w;
        left -= w;
        return [...(shown ? [layer(color, rect(x, y, shown, 3), { flat: true })] : []), ...(caret ? [layer("#ffffff", rect(x + shown + 1, y - 1, 2, 5), { flat: true })] : [])];
      }),
    ];
  },
  cpp: (t) => [
    layer("#5c9bd6", path(HEX)),
    layer("#1f5a9c", clip(rect(20, 0, 20, 40), path(HEX))),
    layer("#ffffff", part(m.Cplusplus, [1], -1, 5, 30), { flat: true }),
    layer(t < 0.45 ? "#ffe27a" : "#ffffff", at(0, -3 * bump(t, 0, 0.4), plus(20, 17, 6)), { flat: true }),
    layer(t > 0.2 && t < 0.65 ? "#ffe27a" : "#ffffff", at(0, -3 * bump(t, 0.2, 0.4), plus(28, 17, 6)), { flat: true }),
  ],
  go: (t) => {
    const look = t < 0.35 ? 0 : t < 0.55 ? -1 : t < 0.8 ? 2 : 0;
    const blink = t > 0.88;
    const eye = (x) => [layer("#ffffff", dot(x, 15, 6.6), { flat: true }), blink ? layer(INK, rect(x - 5, 15, 10, 1.6), { flat: true }) : layer(INK, dot(x + 1 + look, 15.5, 2.6), { flat: true })];
    return [
      layer("#00a7d0", dot(7, 7, 4) + dot(33, 7, 4)),
      layer("#5fd4ef", `<path d="M20 2.500c10 0 14 6 14 14v21H6v-21c0-8 4-14 14-14z"/>`),
      ...eye(12.5),
      ...eye(27.5),
      layer("#f6d2a2", `<ellipse cx="20" cy="24.5" rx="6" ry="3.6"/>`, { flat: true }),
      layer(INK, `<ellipse cx="20" cy="22" rx="3" ry="2"/>`, { flat: true }),
      layer("#ffffff", rect(17, 27, 6, 4 + round(bump(t, 0.4, 0.3))), { flat: true }),
      layer(INK, rect(19.5, 28, 1, 4), { flat: true, cut: 0.4 }),
    ];
  },
  react: (t) => {
    const orbit = (a) => turn(a + 60 * t, 20, 20, `<ellipse cx="20" cy="20" rx="14.5" ry="5.6" fill="none" stroke="#000" stroke-width="1.9"/>`);
    const electron = (a, p) => {
      const q = (t + p) * 2 * PI, r = ((a + 60 * t) * PI) / 180, ex = 14.5 * cos(q), ey = 5.6 * sin(q);
      return dot(20 + ex * cos(r) - ey * sin(r), 20 + ex * sin(r) + ey * cos(r), 1.9);
    };
    return [
      layer("#20304f", dot(20, 20, 17.6)),
      layer("#61dafb", orbit(0) + orbit(60) + orbit(120), { flat: true, cut: 0.42 }),
      layer("#61dafb", dot(20, 20, 3.4)),
      layer("#ffffff", electron(0, 0) + electron(60, 1 / 3) + electron(120, 2 / 3), { flat: true }),
    ];
  },
  nextjs: (t) => {
    const a = t * 360;
    return [
      layer("#ffffff", dot(20, 20, 15), { flat: true }),
      layer("#17141f", part(m.Nextdotjs, [0], 3, 3, 34), { flat: true }),
      layer("#ffffff", clip(rect(0, 0, 40, 13 + 13 * min(1, 0.35 + t)), part(m.Nextdotjs, [1], 3, 3, 34)), { flat: true }),
      layer("#8d86a8", turn(a, 20, 20, line("M20 4.500A15.5 15.5 0 0 1 32 10", 2)) + turn(a + 180, 20, 20, line("M20 4.500A15.5 15.5 0 0 1 28 6.7", 2)), { flat: true }),
    ];
  },
  flutter: (t) => {
    const a = round(4 * bump(t, 0.05, 0.4)), b = round(4 * bump(t, 0.25, 0.4));
    return [
      layer("#54c5f8", at(a, -a, part(m.Flutter, [0], 3, 3, 34))),
      layer("#29b6f6", at(b, 0, part(m.Flutter, [1], 3, 3, 34))),
      layer("#01579b", at(b, 0, clip(`<path d="M10 28L40 28L40 40L22 40z"/>`, part(m.Flutter, [1], 3, 3, 34))), {}),
    ];
  },
  capacitor: (t) => {
    const gap = t < 0.5 ? round(4 * sin(t * 2 * PI)) : 0;
    const spark = t > 0.5 && t < 0.75;
    return [
      layer("#53b9ff", at(gap, -gap, part(m.Capacitor, [0], 5, 5, 30))),
      layer("#119eff", at(-gap, gap, part(m.Capacitor, [1], 5, 5, 30))),
      ...(spark ? [layer("#ffd23e", turn(45, 20, 20, rect(19, 1, 2, 6) + rect(19, 33, 2, 6)) + line("M9 13L5 11M13 9L11 5M31 27l4 2M27 31l2 4", 1.8), { free: true, flat: true })] : []),
    ];
  },
  tailwindcss: (t) => [
    layer("#38bdf8", part(m.Tailwindcss, [0], 2, 3, 36), { warp: (x) => 2.4 * sin(x * 0.24 - t * 2 * PI) }),
    layer("#0ea5e9", part(m.Tailwindcss, [1], 2, 3, 36), { warp: (x) => 2.4 * sin(x * 0.24 - t * 2 * PI) }),
  ],
  framermotion: (t) => [
    layer("#2f7bff", at(-5 * bump(t, 0.05, 0.4), 0, part(m.Framer, [0], 3, 3, 34))),
    layer("#a04bff", at(5 * bump(t, 0.2, 0.4), 0, part(m.Framer, [1], 3, 3, 34))),
    layer("#ff3f8e", at(-5 * bump(t, 0.35, 0.4), 0, part(m.Framer, [2], 3, 3, 34))),
  ],
  pwa: (t) => {
    const done = t > 0.62;
    return [
      layer("#5a2bd0", rect(8, 2, 24, 36, 4)),
      layer("#f3ecff", rect(11, 6, 18, 26), { flat: true }),
      layer("#cdb8ff", rect(18, 34, 4, 2), { flat: true }),
      ...(done
        ? [layer("#1f9d57", line("M14.5 19.500l4 4 7-8", 3), { flat: true })]
        : [
            layer("#5a2bd0", at(0, (t / 0.62) * 6 - 3, rect(18.5, 9, 3, 7) + path("M14 15h12l-6 7z")), { flat: true }),
            layer("#5a2bd0", rect(14, 26, 12, 2) + rect(14, 24, 2, 3) + rect(24, 24, 2, 3), { flat: true }),
          ]),
    ];
  },
  serviceworkers: (t) => [
    layer("#ff8a1f", gear(16, 23, 10.5, 8, 45 * t)),
    layer("#fff4f0", dot(16, 23, 4.2), { flat: true }),
    layer("#7a5cff", gear(30, 10, 5.8, 6, 30 - 60 * t)),
    layer("#fff4f0", dot(30, 10, 2.1), { flat: true }),
  ],
  nodejs: (t) => {
    const points = [[20, 3], [34.8, 11.5], [34.8, 28.5], [20, 37], [5.2, 28.5], [5.2, 11.5], [20, 3]];
    const p = t * 6, i = floor(p) % 6, f = p - floor(p);
    const [x, y] = [0, 1].map((k) => points[i][k] + (points[i + 1][k] - points[i][k]) * f);
    return [
      layer("#3c873a", path(HEX)),
      layer("#6cc24a", clip(`<path d="M0 0H40V11L20 21L0 11z"/>`, path(HEX))),
      layer("#ffffff", line("M17 14v12a3 3 0 0 1-6 0", 3), { flat: true }),
      layer("#ffffff", line("M29 16.500c-1-3-8-3-8 .5 0 4 8 2 8 6 0 4-8 3.5-8.5.5", 2.8), { flat: true }),
      layer("#eaffb0", dot(x, y, 2.6), { flat: true }),
    ];
  },
  express: (t) => {
    const x = round(4 * bump(t, 0.15, 0.45));
    return [
      layer("#2b2740", rect(2, 6, 36, 28, 4)),
      layer("#ffffff", at(x, 0, part(m.Express, [0, 1], 6, 7, 26, 'stroke="#000" stroke-width=".9"') + part(m.Express, [2], 6, 7, 26, 'stroke="#000" stroke-width=".9"')), { flat: true, cut: 0.45 }),
      ...(x > 1 ? [layer("#ffd23e", rect(4, 14, x, 1) + rect(4, 20, x + 1, 1) + rect(4, 26, x, 1), { flat: true })] : []),
    ];
  },
  postgresql: (t) => {
    const flap = round(1.4 * bump(t, 0.1, 0.25) + 1.4 * bump(t, 0.4, 0.25));
    const blink = t > 0.8 && t < 0.92;
    return [
      layer("#4d86b8", at(-flap, 0, `<path d="M14 5C6 3 3 8 4 15c1 8 4 13 7 13 3 0 5-3 5-7z"/>`)),
      layer("#4d86b8", at(flap, 0, `<path d="M26 5c8-2 11 3 10 10-1 8-4 13-7 13-3 0-5-3-5-7z"/>`)),
      layer("#336791", `<path d="M20 4c7 0 10 5 10 11 0 7-3 9-4 12-.5 3-.5 5-1 7-.5 2-2 3-4 3-3 0-4-2-4-5V27c-3-2-7-5-7-12C10 9 13 4 20 4z"/>`),
      layer("#ffffff", blink ? rect(13, 15, 4, 1) + rect(23, 15, 4, 1) : rect(13, 13, 4, 4, 1) + rect(23, 13, 4, 4, 1), { flat: true }),
      ...(blink ? [] : [layer(INK, rect(15, 14, 2, 2) + rect(23, 14, 2, 2), { flat: true })]),
      layer("#ffffff", line("M15 25c-2 3-5 3.5-7 2M26 25c2 3 5 3.5 7 2", 2.2), { flat: true }),
      layer("#1f4668", rect(18, 29, 4, 1) + rect(19, 32, 4, 1), { flat: true }),
    ];
  },
  supabase: (t) => {
    const flash = (t > 0.1 && t < 0.2) || (t > 0.28 && t < 0.42);
    const bolt = part(m.Supabase, [0], 4, 4, 32);
    return [
      layer(flash ? "#a8ffd9" : "#3ecf8e", bolt),
      layer(flash ? "#5fe8ac" : "#249361", clip(`<path d="M20 26h20v14H18z"/>`, bolt)),
      ...(flash ? [layer("#ffd23e", line("M5 12L2 10M9 6L7 3M35 29l3 2M31 35l2 3", 2), { free: true, flat: true })] : []),
    ];
  },
  prisma: (t) => {
    const lit = t > 0.3 && t < 0.85;
    const reach = max(0, min(1, (t - 0.35) * 5)) * 13;
    return [
      ...(t > 0.12 && t < 0.85 ? [layer("#ffd23e", rect(0, 24, min(12, (t - 0.12) * 60), 2), { free: true, flat: true })] : []),
      ...(lit ? ["#ff5a6e", "#ffb52e", "#3ecf8e", "#4a9dff"].map((c, i) => layer(c, rect(27, 17 + i * 3, reach, 2), { free: true, flat: true })) : []),
      layer("#3b4a75", part(m.Prisma, [0], 3, 3, 34)),
      layer(lit ? "#a9b8ff" : "#7c8ce0", part(m.Prisma, [1], 3, 3, 34)),
    ];
  },
  oracledb: (t) => {
    const lift = -round(4 * bump(t, 0.15, 0.45));
    return [
      layer("#c4291c", drum(6, 8, 28, 29, 4.5)),
      layer("#7a120c", lid(6, 8, 28, 4.5), { flat: true }),
      layer("#f0564a", at(0, lift, drum(6, 3, 28, 13, 4.5))),
      layer("#ff9c8f", at(0, lift, lid(6, 3, 28, 4.5))),
      layer("#ffffff", part(m.Oracle, null, 11, 17, 18), { flat: true }),
    ];
  },
  mongodb: (t) => {
    const lean = 9 * wave(t);
    return [
      layer("#7a5a3a", rect(19, 31, 2, 7), { flat: true }),
      layer("#4fb053", turn(lean, 20, 37, path("M20 1C27 8 32 14 31 22 30 29 24 32 20 35 16 32 10 29 9 22 8 14 13 8 20 1z"))),
      layer("#2f7d38", turn(lean, 20, 37, path("M20 1C27 8 32 14 31 22 30 29 24 32 20 35z"))),
      layer("#d9f5c9", turn(lean, 20, 37, rect(19, 11, 1.6, 23)), { flat: true }),
    ];
  },
  valkey: (t) => {
    const a = -35 * bump(t, 0.15, 0.55);
    return [
      layer("#3d49c9", path(HEX)),
      layer("#6b7bff", clip(`<path d="M0 0H40V11L20 20L0 11z"/>`, path(HEX))),
      layer("#ffffff", turn(a, 20, 14, `<path fill-rule="evenodd" d="M20 7a7 7 0 1 0 .010 0zM20 11a3 3 0 1 1-.010 0z"/>` + rect(18.5, 20, 3, 13) + rect(21, 24, 4, 2.5) + rect(21, 29, 5, 2.5)), { flat: true }),
    ];
  },
  mysqlheatwave: (t) => {
    const y = round(2 * wave(t)), sea = (p) => (x) => 1.5 * sin(x * 0.42 - (t + p) * 2 * PI);
    return [
      layer("#ffa726", dot(27, 13, 9.5 + 0.7 * wave(t, 0.25))),
      layer("#1c7fa6", at(0, y, turn(-4 + 7 * wave(t, 0.2), 20, 20, `<path d="M3 29C3 16 13 8 24 11c2-3 5-4 7-4-1 2-1 4-1 5 3 2 5 4 8 5-2 2-5 2-8 2-7-1-13 3-16 12-4-1-7-1-11-2z"/>`))),
      layer("#e6fbff", at(0, y, turn(-4 + 7 * wave(t, 0.2), 20, 20, `<path d="M31 18.500c-8-1.5-14 3-17 11l4 1c2-6 6-10 13-12z"/>`)), { flat: true }),
      layer(INK, at(0, y, rect(28, 14, 2, 2)), { flat: true }),
      layer("#5cc8e8", rect(2, 30, 36, 7), { warp: sea(0) }),
    ];
  },
  docker: (t) => {
    const y = round(1.4 * wave(t));
    const boxes = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    return [
      layer("#8fd0ff", boxes.map((id, i) => at(0, y - 3 * bump(t, 0.05 + i * 0.07, 0.25), part(m.Docker, [id], 2, 0, 36))).join(""), { flat: true }),
      layer("#2496ed", at(0, y, part(m.Docker, [9], 2, 0, 36))),
      layer("#ffffff", at(0, y, rect(10, 23, 2, 2)), { flat: true }),
      layer("#5cc8e8", rect(2, 33, 36, 4), { warp: (x) => 1.3 * sin(x * 0.5 - t * 2 * PI), flat: true }),
    ];
  },
  neo4j: (t) => {
    const nodes = [[9, 10, 5.5, "#4c8eda"], [31, 9, 4.5, "#f79767"], [29, 30, 6.5, "#57c7a3"], [9, 30, 4.5, "#c990c0"]];
    const links = [[0, 1], [0, 2], [2, 3], [1, 2]];
    const step = floor(t * 4), f = t * 4 - step;
    const [a, b] = links[step].map((i) => nodes[i]);
    return [
      layer("#6b6390", links.map(([p, q]) => line(`M${nodes[p][0]} ${nodes[p][1]}L${nodes[q][0]} ${nodes[q][1]}`, 2)).join(""), { flat: true, free: true }),
      layer("#ffb52e", dot(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 2.4), { flat: true }),
      ...nodes.map(([x, y, r, c], i) => layer(c, dot(x, y, r + (links[step][0] === i ? 1 : 0)))),
    ];
  },
  aws: (t) => {
    const up = (i) => -4 * bump(t, 0.05 + i * 0.12, 0.3);
    const put = (ids, extra = "") => part(m.Aws, ids, 1, 1, 38, extra);
    return [
      layer("#2c3a52", at(0, up(0), put([0, 1])) + at(0, up(1), put([2])) + at(0, up(2), put([3])), { flat: true, free: true }),
      layer("#ff9900", clip(rect(0, 0, 4 + 60 * min(1, 0.15 + t * 1.3), 40), put([4, 5], 'stroke="#000" stroke-width="16"')), { flat: true, free: true, cut: 0.42 }),
    ];
  },
  oci: (t) => {
    const y = round(1.5 * wave(t));
    const drops = [11, 20, 29].map((x, i) => rect(x - 1, 29 + ((t * 2 + i / 3) % 1) * 7, 2, 3)).join("");
    return [
      layer("#7fb2e8", drops, { free: true, flat: true }),
      layer("#e0402f", at(0, y - 1, `<path d="M11 29a8 8 0 0 1-1-16 11 11 0 0 1 21-1 8.5 8.5 0 0 1 0 17z"/>`)),
      layer("#ffffff", at(0, y - 1, part(m.Oracle, null, 11, 11, 18)), { flat: true }),
    ];
  },
  cicd: (t) => {
    const q = t * 2 * PI, spot = (a) => [20 + (14 * cos(a)) / (1 + sin(a) ** 2), 20 + (20 * sin(a) * cos(a)) / (1 + sin(a) ** 2)];
    const loop = (from, to) => {
      let d = "";
      for (let i = 0; i <= 40; i++) d += `${d ? "L" : "M"}${spot(from + ((to - from) * i) / 40).join(" ")}`;
      return line(d, 5.4, "butt");
    };
    const [x, y] = spot(q), [x2, y2] = spot(q - 0.35);
    return [
      layer("#2f7bff", loop(-PI / 2, PI / 2)),
      layer("#1fae6a", loop(PI / 2, (3 * PI) / 2)),
      layer("#ffe27a", dot(x2, y2, 1.6), { flat: true }),
      layer("#ffffff", dot(x, y, 2.6), { flat: true }),
    ];
  },
  fcm: (t) => {
    const flicker = (x) => (x > 14 && x < 28 ? 1.6 * wave(t * 2, x * 0.06) : 0);
    const pop = min(1, max(0, (t - 0.35) * 8)) * (t < 0.9 ? 1 : 0);
    return [
      layer("#ff9100", part(m.Firebase, [0], 2, 4, 33), { warp: flicker }),
      layer("#ffc93c", part(m.Firebase, [1], 2, 4, 33), { warp: flicker }),
      layer("#e5391f", part(m.Firebase, [2, 3], 2, 4, 33), {}),
      ...(pop ? [layer("#e0315a", dot(31, 9, 6.5 * pop))] : []),
      ...(pop === 1 ? [layer("#ffffff", rect(30, 5, 2, 5) + rect(30, 11, 2, 2), { flat: true })] : []),
    ];
  },
  onesignal: (t) => {
    const a = 9 * sin(t * 4 * PI) * (t < 0.75 ? 1 : 0);
    const ring = t < 0.75 && floor(t * 8) % 2 === 0;
    return [
      layer("#ffd23e", turn(-a * 0.7, 20, 8, dot(20, 33, 3.4))),
      layer("#e54b4d", turn(a, 20, 5, dot(20, 5, 2.6) + `<path d="M20 5c7 0 10 5 10 11 0 7 2 10 4 13v2H6v-2c2-3 4-6 4-13C10 10 13 5 20 5z"/>`)),
      layer("#ffc9c2", turn(a, 20, 5, rect(14, 12, 2, 9)), { flat: true }),
      ...(ring ? [layer("#e54b4d", line("M5 9c-2 3-2.5 6-2 9M35 9c2 3 2.5 6 2 9", 2), { free: true, flat: true })] : []),
    ];
  },
  googleoauth: (t) => {
    const g = part(m.Google, [0], 2, 2, 31);
    const open = t > 0.25 && t < 0.65;
    const areas = [["#ea4335", "M17.5 17.500L0 7V0H40V6z"], ["#fbbc05", "M17.5 17.500L0 6V29z"], ["#34a853", "M17.5 17.500L0 28V40H28V27z"], ["#4285f4", "M17.5 14H40V40H28L20 24z"]];
    return [
      ...areas.map(([c, d]) => layer(c, clip(`<path d="${d}"/>`, g))),
      layer("#8a83a3", at(open ? 3 : 0, open ? -3 : 0, line("M26 27v-3a4 4 0 0 1 8 0v3", 2.4)), {}),
      layer("#ffc93c", rect(23, 26, 14, 11, 1.5)),
      layer(INK, rect(29, 29, 2, 5), { flat: true }),
    ];
  },
  resend: (t) => {
    const rise = round(9 * bump(t, 0.1, 0.8));
    return [
      layer("#3a3452", `<path d="M3 18L20 5L37 18z"/>`),
      layer("#ffffff", rect(8, 13 - rise * 0.9, 24, 20)),
      layer("#17141f", part(m.Resend, null, 13, 14.5 - rise * 0.9, 12), { flat: true }),
      layer("#2b2740", path("M3 17L20 29L37 17V37H3z")),
      layer("#6d6590", line("M4 36L15 26M36 36L25 26", 1.5), { flat: true }),
    ];
  },
  jwt: (t) => {
    const colors = ["#2b2740", "#fb2f6d", "#a03bff", "#00a8ef", "#12c4b4"];
    return m.Jsonwebtokens.shapes.map((_, i) => {
      const a = [0, 1, 9, 8, 7, 6, 5, 4, 3, 2].indexOf(i);
      const push = 3 * bump((t + 1 - a / 10) % 1, 0, 0.3);
      return layer(colors[i % 5], part(m.Jsonwebtokens, [i], 5 + spokeX(i) * push, 5 + spokeY(i) * push, 30));
    });
  },
  gitgithub: (t) => {
    // Rests on Git, flips like a coin, rests on GitHub, flips back
    const flip = t < 0.38 ? 0 : t < 0.5 ? (t - 0.38) / 0.12 : t < 0.88 ? 1 : 1 - (t - 0.88) / 0.12;
    const width = max(0.12, Math.abs(cos(flip * PI)));
    const squash = (svg) => `<g transform="translate(20 0) scale(${width} 1) translate(-20 0)">${svg}</g>`;
    if (flip < 0.5) {
      const p = min(1, t / 0.36);
      return [
        layer("#ffffff", squash(path("M20 5L35 20L20 35L5 20z")), { flat: true }),
        layer("#f05032", squash(part(m.Git, [0], 3, 3, 34)), {}),
        ...(flip ? [] : [layer("#ffe27a", dot(20.3, 27 - 15 * p, 1.9), { flat: true })]),
      ];
    }
    return [
      layer("#ffffff", squash(dot(20, 20, 15)), { flat: true }),
      layer("#2b2740", squash(part(m.Github, [0], 3, 3, 34)), { flat: true }),
    ];
  },
  vercel: (t) => {
    const y = -3 * bump(t, 0.05, 0.35), s = -10 + 70 * max(0, (t - 0.35) / 0.5);
    const tri = path("M20 4L38 35H2z");
    return [
      layer("#1c1826", at(0, y, tri)),
      layer("#8d86a8", at(0, y, clip(`<path d="M${s} 0h6L${s - 12} 40h-6z"/>`, tri)), { flat: true }),
      layer("#ffffff", at(0, y, clip(`<path d="M${s + 8} 0h2L${s - 8} 40h-2z"/>`, tri)), { flat: true }),
    ];
  },
  figma: (t) => {
    const out = (i) => 4 * bump(t, 0.05 + i * 0.09, 0.35);
    return [
      layer("#f24e1e", at(-out(0), -out(0) / 2, `<path d="M20 2v12h-6a6 6 0 0 1 0-12z"/>`)),
      layer("#ff7262", at(out(1), -out(1) / 2, `<path d="M20 2h6a6 6 0 0 1 0 12h-6z"/>`)),
      layer("#a259ff", at(-out(2), 0, `<path d="M20 14v12h-6a6 6 0 0 1 0-12z"/>`)),
      layer("#1abcfe", at(out(3), 0, dot(26, 20, 6))),
      layer("#0acf83", at(-out(4), out(4) / 2, `<path d="M20 26v6a6 6 0 1 1-6-6z"/>`)),
    ];
  },
};

/** Direction from the centre to a JWT spoke, read from where its outline sits. */
function spokeMiddle(i) {
  const d = m.Jsonwebtokens.shapes[i], [, x, y] = d.match(/^M([-\d.e]+) ([-\d.e]+)/).map(Number);
  const dx = x - 12, dy = y - 12, length = Math.hypot(dx, dy) || 1;
  return [dx / length, dy / length];
}
function spokeX(i) { return spokeMiddle(i)[0]; }
function spokeY(i) { return spokeMiddle(i)[1]; }

// ── Painting ────────────────────────────────────────────────
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, amount) => a.map((v, i) => round(v + (b[i] - v) * amount));

async function mask({ svg, warp, cut = 0.5 }) {
  const side = SIZE * OVER;
  const { data } = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="0 0 ${SIZE} ${SIZE}">${svg}</svg>`))
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const on = new Uint8Array(SIZE * SIZE);
  for (let x = 0; x < SIZE; x++) {
    const shift = warp ? round(warp(x)) : 0;
    for (let y = 0; y < SIZE; y++) {
      const from = y - shift;
      if (from < 0 || from >= SIZE) continue;
      let sum = 0;
      for (let j = 0; j < OVER; j++) for (let i = 0; i < OVER; i++) sum += data[((from * OVER + j) * side + x * OVER + i) * 4 + 3];
      on[y * SIZE + x] = sum / (OVER * OVER * 255) >= cut ? 1 : 0;
    }
  }
  return on;
}

async function paint(layers) {
  const masks = await Promise.all(layers.map(mask));
  const out = Buffer.alloc(SIZE * SIZE * 4);
  const set = (i, color) => out.set([...color, 255], i * 4);
  const solid = new Uint8Array(SIZE * SIZE);
  layers.forEach((l, k) => { if (!l.free) masks[k].forEach((v, i) => { if (v) solid[i] = 1; }); });
  const has = (on, x, y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && on[y * SIZE + x];

  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    if (!solid[y * SIZE + x] && (has(solid, x - 1, y) || has(solid, x + 1, y) || has(solid, x, y - 1) || has(solid, x, y + 1))) set(y * SIZE + x, rgb(INK));
  }
  layers.forEach((l, k) => {
    const on = masks[k], base = rgb(l.color), light = mix(base, [255, 255, 255], 0.42), dark = mix(base, rgb(INK), 0.34);
    let top = SIZE, bottom = 0;
    on.forEach((v, i) => { if (v) { top = min(top, floor(i / SIZE)); bottom = max(bottom, floor(i / SIZE)); } });
    const deep = top + (bottom - top) * 0.68;
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      if (!has(on, x, y)) continue;
      let color = base;
      if (!l.flat) {
        const upper = !has(on, x, y - 1) || !has(on, x - 1, y), lower = !has(on, x, y + 1) || !has(on, x + 1, y);
        if (upper && !lower) color = light;
        else if (lower && !upper) color = dark;
        else if (bottom - top > 14 && y > deep && (x + y) % 2 === 0) color = mix(base, dark, 0.55);
      }
      set(y * SIZE + x, color);
    }
  });
  return out;
}

mkdirSync(OUT, { recursive: true });
const sheets = await Promise.all(
  Object.entries(icons).map(async ([name, draw]) => {
    const sheet = Buffer.alloc(SIZE * FRAMES * SIZE * 4);
    for (let f = 0; f < FRAMES; f++) {
      const frame = await paint(draw(f / FRAMES));
      for (let y = 0; y < SIZE; y++) frame.copy(sheet, (y * SIZE * FRAMES + f * SIZE) * 4, y * SIZE * 4, (y + 1) * SIZE * 4);
    }
    const png = await sharp(sheet, { raw: { width: SIZE * FRAMES, height: SIZE, channels: 4 } }).png({ palette: true, colours: 64, dither: 0 }).toBuffer();
    await sharp(png).webp({ lossless: true, effort: 6 }).toFile(`${OUT}/${name}.webp`);
    return { name, png };
  }),
);
console.log(`${sheets.length} icons, ${FRAMES} frames each`);

if (process.argv[2]) {
  // Four moments of every icon, four icons to a row
  const cell = 80, across = 4;
  const tiles = await Promise.all(sheets.flatMap(({ png }, i) => [0, 9, 18, 30].map(async (f, k) => ({
    input: await sharp(await sharp(png).extract({ left: f * SIZE, top: 0, width: SIZE, height: SIZE }).toBuffer()).resize(cell, cell, { kernel: "nearest" }).toBuffer(),
    left: (i % across) * (cell * 4 + 40) + k * cell, top: floor(i / across) * (cell + 10) + 5,
  }))));
  await sharp({ create: { width: across * (cell * 4 + 40), height: Math.ceil(sheets.length / across) * (cell + 10), channels: 3, background: "#fffcfa" } }).composite(tiles).png().toFile(process.argv[2]);
}
