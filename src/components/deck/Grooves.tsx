import { Circle, FillType, Group, Path, RadialGradient, Skia, SweepGradient, vec } from '@shopify/react-native-skia';

import { cssPct, RECORD_R as R } from '@/theme/geometry';
import { record } from '@/theme/tokens';

const pct = (p: number) => cssPct(p, R);
const ring = (from: number, to: number) =>
  Skia.PathBuilder.Make().addCircle(R, R, pct(to)).addCircle(R, R, pct(from)).setFillType(FillType.EvenOdd).build();
const t = (c: string) => c.replace(/[\d.]+\)$/, '0)');

/**
 * Static, translucent grooves over the turning colour (prototype .vbase), in a 2R x 2R box.
 * Rotationally symmetric, so they never need to turn. `pt` = deck units per screen point.
 */
export function Grooves({ pt }: { pt: number }) {
  const dark = Skia.PathBuilder.Make(), light = Skia.PathBuilder.Make();
  for (let r = 0; r < R; r += 2 * pt) {
    dark.addCircle(R, R, r + 0.5 * pt);
    light.addCircle(R, R, r + 1.5 * pt);
  }
  return (
    <Group clip={Skia.RRectXY(Skia.XYWHRect(0, 0, 2 * R, 2 * R), R, R)}>
      <Path path={dark.build()} color={record.grooveDark} style="stroke" strokeWidth={pt} />
      <Path path={light.build()} color={record.grooveLight} style="stroke" strokeWidth={pt} />
      <Circle cx={R} cy={R} r={R}>
        <RadialGradient c={vec(R, R)} r={pct(70.7)} colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.2)']} positions={[0, 35.2 / 70.7, 1]} />
      </Circle>
      {[[59, 60.2], [73, 74.2], [86, 87]].map(([a, b]) => <Path key={a} path={ring(a, b)} color="rgba(255,255,255,.07)" />)}
      <Path path={ring(33.6, 35)} color="rgba(0,0,0,.5)" />
      <Path path={ring(69.4, 71)} color="rgba(0,0,0,.5)" />
    </Group>
  );
}

/** Two opposite warm light streaks that stay put while the record turns under them. */
export function Sheen() {
  const sh = record.sheen;
  const stops: [number, string][] = [[0, t(sh)], [14, t(sh)], [28, sh], [44, t(sh)], [194, t(sh)], [208, sh], [224, t(sh)], [360, t(sh)]];
  // Mask: transparent inside 35% (CSS farthest-corner), opaque from 36%.
  const mask = Skia.PathBuilder.Make().addCircle(R, R, R).addCircle(R, R, pct(35.5)).setFillType(FillType.EvenOdd).build();
  return (
    <Group clip={mask} opacity={record.sheenOpacity}>
      <Group origin={vec(R, R)} transform={[{ rotate: ((record.sheenAngleDeg - 90) * Math.PI) / 180 }]}>
        <Circle cx={R} cy={R} r={R}>
          <SweepGradient c={vec(R, R)} colors={stops.map(([, c]) => c)} positions={stops.map(([d]) => d / 360)} />
        </Circle>
      </Group>
    </Group>
  );
}
