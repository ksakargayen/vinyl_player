import { geometry } from './tokens';

// Deck design space (docs/DESIGN.md): 1000 x 760, scaled to fit.
export const W = geometry.design.width;
export const H = geometry.design.height;
export const C = { x: geometry.platter.cx, y: geometry.platter.cy }; // record / platter centre
export const P = geometry.arm.pivot;
export const L = geometry.arm.length;
export const REST_DEG = geometry.arm.restDeg;
export const RECORD_R = geometry.record.r;
// The label is inset 33.7% of the record's box on each side.
export const LABEL_R = RECORD_R * (1 - (2 * geometry.record.labelInsetPct) / 100);

const D = Math.hypot(P.x - C.x, P.y - C.y);
const ALPHA = Math.atan2(C.y - P.y, C.x - P.x);
const { grooveOuter, grooveInner } = geometry.arm;

/** Arm rotation in degrees (0 = +x, clockwise) for track progress p in [0, 1]. */
export function armAngle(p: number) {
  'worklet';
  const r = grooveOuter - (grooveOuter - grooveInner) * p;
  const cos = (D * D + L * L - r * r) / (2 * D * L);
  return ((ALPHA - Math.acos(Math.max(-1, Math.min(1, cos)))) * 180) / Math.PI;
}

/**
 * CSS `radial-gradient(circle, …)` percentages are of the farthest-corner distance (r·√2 for a
 * circle's square box). The prototype's record and sleeve use them, so convert to a radius.
 */
export const cssPct = (pct: number, r: number) => (pct / 100) * r * Math.SQRT2;
