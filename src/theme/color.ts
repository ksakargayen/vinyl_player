// Album colours (docs/DESIGN.md → Album colours). Pure functions so they can be tested.
export type HSL = [number, number, number]; // h degrees, s and l in 0..1

export interface Palette {
  a: HSL;
  b: HSL;
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (d) {
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}

export function hexToHsl(hex: string): HSL {
  const n = parseInt(hex.replace('#', ''), 16);
  return rgbToHsl((n >> 16) & 255, (n >> 8) & 255, n & 255);
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** CSS colour string for c, with lightness/saturation nudged by dl/ds. */
export const hsl = (c: HSL, dl = 0, ds = 0) =>
  `hsl(${c[0].toFixed(0)},${(clamp01(c[1] + ds) * 100).toFixed(0)}%,${(clamp01(c[2] + dl) * 100).toFixed(0)}%)`;

/** Most common, most colourful pixels → two colours. `px` is RGBA bytes. */
export function quantize(px: ArrayLike<number>): [HSL, HSL] | null {
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>();
  for (let k = 0; k < px.length; k += 4) {
    if (px[k + 3] < 128) continue;
    const r = px[k], g = px[k + 1], b = px[k + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const o = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    o.n++; o.r += r; o.g += g; o.b += b;
    buckets.set(key, o);
  }
  const list = [...buckets.values()].map((o) => {
    const c = [o.r / o.n, o.g / o.n, o.b / o.n], h = rgbToHsl(c[0], c[1], c[2]);
    return { c, h, score: o.n * (0.25 + h[1]) * (h[2] > 0.08 && h[2] < 0.92 ? 1 : 0.2) };
  });
  if (!list.length) return null;
  list.sort((x, y) => y.score - x.score);
  const p = list[0];
  const q = list.slice(1).find(({ c }) => Math.hypot(c[0] - p.c[0], c[1] - p.c[1], c[2] - p.c[2]) > 70);
  return [p.h, (q ?? p).h];
}

const tune = (h: HSL, lo: number, hi: number): HSL =>
  [h[0], h[1] > 0.12 ? Math.max(h[1], 0.5) : h[1], Math.max(lo, Math.min(hi, h[2]))];

/** Tune two raw colours for vinyl; keep B distinguishable from A. */
export function palette(a: HSL, b: HSL): Palette {
  const A = tune(a, 0.42, 0.6);
  let B = tune(b, 0.2, 0.72);
  if (Math.abs(A[0] - B[0]) < 18 && Math.abs(A[2] - B[2]) < 0.15) B = [B[0], B[1], A[2] > 0.45 ? A[2] - 0.26 : A[2] + 0.26];
  return { a: A, b: B };
}

export const labelRing = (p: Palette) => hsl(p.a, -0.04);
export const labelInk = (p: Palette) => hsl(p.a, -p.a[2] + 0.18, -0.1);

export const neutral = palette(hexToHsl('#4a4a4a'), hexToHsl('#1e1e1e'));
