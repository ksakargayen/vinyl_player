// Turntable design space (docs/DESIGN.md): 640 x 520, scaled to fit.
export const W = 640;
export const H = 520;
export const C = { x: 270, y: 260 }; // record / platter centre
export const P = { x: 570, y: 90 }; // tonearm pivot
export const L = 330; // pivot to stylus
export const REST_DEG = 95;
export const RECORD_R = 215;
export const LABEL_R = 78;

const D = Math.hypot(P.x - C.x, P.y - C.y);
const ALPHA = Math.atan2(C.y - P.y, C.x - P.x);

/** Arm rotation in degrees for track progress p in [0, 1]. */
export function armAngle(p: number) {
  'worklet';
  const r = 200 - 105 * p;
  const cos = (D * D + L * L - r * r) / (2 * D * L);
  return ((ALPHA - Math.acos(Math.max(-1, Math.min(1, cos)))) * 180) / Math.PI;
}
