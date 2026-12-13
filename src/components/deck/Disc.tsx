import { Circle, Group, Path, Skia, SweepGradient, vec } from '@shopify/react-native-skia';

import { Palette } from '@/theme/color';
import { LABEL_R, RECORD_R as R } from '@/theme/geometry';
import { RecordDesign } from '@/theme/tokens';

import { Faces } from './faces';
import { Label } from './Label';
import { seeded, VinylPattern } from './VinylPattern';

// Uneven bright sectors (prototype .var): conic from 8°, CSS 0° = top. Pairs of [deg, alpha].
const varStops: [number, number][] = [[0, 0], [5, 0.07], [14, 0], [61, 0], [64, 0.05], [69, 0], [118, 0], [126, 0.08], [140, 0],
  [201, 0], [208, 0.05], [217, 0], [262, 0], [270, 0.065], [284, 0], [360, 0]];
const deg = Math.PI / 180;

interface Props {
  title: string;
  artist: string;
  design: RecordDesign;
  palette: Palette;
  seed: number;
  faces: Faces;
  /** Deck units per screen point. */
  pt: number;
}

/** Everything that turns with the record, in a 2R x 2R box. Baked to one image per track + design. */
export function Disc({ title, artist, design, palette, seed, faces, pt }: Props) {
  const s = (2 * R) / 100; // prototype record box is 100 units
  const r = seeded(seed + 101);
  const dust = Array.from({ length: 46 }, () => {
    const rr = (18 + r() * 29) * s, a = r() * 2 * Math.PI;
    return { x: R + rr * Math.cos(a), y: R + rr * Math.sin(a), o: 0.2 + r() * 0.5, small: r() < 0.35 };
  });
  const scratchList = Array.from({ length: 16 }, () => {
    const rr = 19 + r() * 26, a0 = r() * 2 * Math.PI, a1 = a0 + 0.12 + r() * 0.55;
    return { rr, a0, a1, o: 0.08 + r() * 0.16, w: 0.06 + r() * 0.12 };
  });
  return (
    <Group clip={Skia.RRectXY(Skia.XYWHRect(0, 0, 2 * R, 2 * R), R, R)}>
      <Group transform={[{ scale: s }]}>
        <VinylPattern design={design} palette={palette} seed={seed} />
      </Group>
      <Group origin={vec(R, R)} transform={[{ rotate: (8 - 90) * deg }]}>
        <Circle cx={R} cy={R} r={R}>
          <SweepGradient c={vec(R, R)} colors={varStops.map(([, a]) => `rgba(255,255,255,${a})`)} positions={varStops.map(([d]) => d / 360)} />
        </Circle>
      </Group>
      {dust.map((d, i) => <Circle key={i} cx={d.x} cy={d.y} r={(d.small ? 0.5 : 1) * pt} color="#fff" opacity={d.o} />)}
      {scratchList.map((c, i) => {
        const p = Skia.PathBuilder.Make().addArc(Skia.XYWHRect((50 - c.rr) * s, (50 - c.rr) * s, 2 * c.rr * s, 2 * c.rr * s), c.a0 / deg, (c.a1 - c.a0) / deg).build();
        return <Path key={i} path={p} color="#fff" opacity={c.o} style="stroke" strokeWidth={c.w * s} />;
      })}
      <Group transform={[{ translateX: R - LABEL_R }, { translateY: R - LABEL_R }, { scale: LABEL_R / 100 }]}>
        <Label title={title} artist={artist} palette={palette} faces={faces} pt={pt} />
      </Group>
    </Group>
  );
}
