import { Group, LinearGradient, RadialGradient, Rect, Skia, vec } from '@shopify/react-native-skia';

import { room } from '@/theme/tokens';

const box = { x: 0, y: 20, w: 1000, h: 740 };
const t = (c: string) => c.replace(/[\d.]+\)$/, '0)');

// CSS linear-gradient(118deg): gradient line through the box centre, long enough to reach the corners.
const a = (118 * Math.PI) / 180, ux = Math.sin(a), uy = -Math.cos(a);
const half = (Math.abs(box.w * ux) + Math.abs(box.h * uy)) / 2;
const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
const rs = room.windowStripe;
const stripes: [number, string][] = [[0, t(rs)], [0.22, t(rs)], [0.22, rs], [0.33, rs], [0.33, t(rs)], [0.38, t(rs)], [0.38, rs], [0.42, rs], [0.42, t(rs)], [1, t(rs)]];

/** CSS radial-gradient(rx ry at x y): an ellipse made by scaling a circle. */
function Ellipse({ x, y, rx, ry, colors, positions }: { x: number; y: number; rx: number; ry: number; colors: string[]; positions: number[] }) {
  return (
    <Group transform={[{ translateX: x }, { translateY: y }, { scaleY: ry / rx }]}>
      <Rect x={-3 * rx} y={-3 * rx} width={6 * rx} height={6 * rx}>
        <RadialGradient c={vec(0, 0)} r={rx} colors={colors} positions={positions} />
      </Rect>
    </Group>
  );
}

/** Window light over the whole deck: warm lamp glow, two diagonal stripes, vignette. Plain alpha. */
export function Fx() {
  return (
    <Group clip={Skia.RRectXY(Skia.XYWHRect(box.x, box.y, box.w, box.h), 16, 16)}>
      <Ellipse x={400} y={box.y + 0.4 * box.h} rx={1.3 * box.w} ry={1.1 * box.h} colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.35)']} positions={[0, 0.6, 1]} />
      <Rect x={box.x} y={box.y} width={box.w} height={box.h}>
        <LinearGradient start={vec(cx - ux * half, cy - uy * half)} end={vec(cx + ux * half, cy + uy * half)}
          colors={stripes.map(([, c]) => c)} positions={stripes.map(([p]) => p)} />
      </Rect>
      <Ellipse x={0.08 * box.w} y={box.y} rx={0.7 * box.w} ry={0.6 * box.h} colors={[room.deckGlow, t(room.deckGlow)]} positions={[0, 0.7]} />
    </Group>
  );
}
