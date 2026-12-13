import { BlurMask, Circle, ColorMatrix, FillType, FractalNoise, Group, Line, LinearGradient, Path, RadialGradient, Rect, RoundedRect, Skia, SkPath, SkRRect, vec } from '@shopify/react-native-skia';

import { C, RECORD_R } from '@/theme/geometry';
import { deck, geometry, recordDesigns } from '@/theme/tokens';

import { Faces, font } from './faces';
import { SpacedText } from './SpacedText';

// White grain, alpha = 1.3·noise − 0.62 (prototype grainF), scaled by `o`. The opacity has to live in
// the matrix: a paint's own opacity is applied before its colour filter, so it would be overwritten.
const grain = (o: number) => [0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1.3 * o, 0, 0, 0, -0.62 * o];
const { platter, slider } = geometry;
const rim = Skia.PathBuilder.Make().addCircle(C.x, C.y, platter.rimOuter).addCircle(C.x, C.y, platter.rimInner)
  .setFillType(FillType.EvenOdd).build();

/** The prototype's darkG: radial highlight at 35%/30% of the circle's box. */
function Dark({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <Circle cx={cx} cy={cy} r={r}>
      <RadialGradient c={vec(cx - 0.3 * r, cy - 0.4 * r)} r={1.8 * r} colors={['#3a3a3c', '#0c0c0d']} />
    </Circle>
  );
}

function Grain({ clip, opacity, freq }: { clip: SkRRect | SkPath; opacity: number; freq: number }) {
  return (
    <Group clip={clip}>
      <Rect x={0} y={0} width={1000} height={760}>
        <FractalNoise freqX={freq} freqY={freq} octaves={2} seed={5} />
        <ColorMatrix matrix={grain(opacity)} />
      </Rect>
    </Group>
  );
}

function Well({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <>
      <RoundedRect x={x} y={y} width={w} height={h} r={6} color={deck.well} />
      <RoundedRect x={x} y={y} width={w} height={h} r={6} color="#fff" opacity={0.06} style="stroke" strokeWidth={1} />
    </>
  );
}

/** Everything on the deck that never moves. Drawn on its own canvas, so it renders once per size. */
/** `px` = device pixels per deck unit; grain finer than a pixel would alias into harsh speckle. */
export function DeckBase({ faces, px }: { faces: Faces; px: number }) {
  const freq = Math.min(1.1, px);
  const plinth = Skia.RRectXY(Skia.XYWHRect(0, 20, 1000, 740), 16, 16);
  const dots = Skia.PathBuilder.Make();
  for (const [r, n] of platter.dotRows) {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      dots.addCircle(C.x + r * Math.cos(a), C.y + r * Math.sin(a), 1.7);
    }
  }
  const ticks = Array.from({ length: 36 }, (_, k) => {
    const a = (k / 36) * Math.PI * 2, r2 = k % 3 ? 84 : 90;
    return { p1: vec(830 + 78 * Math.cos(a), 175 + 78 * Math.sin(a)), p2: vec(830 + r2 * Math.cos(a), 175 + r2 * Math.sin(a)) };
  });
  const det = recordDesigns.map((d) => d.detentY);
  const scale: { y: number; major: boolean }[] = [];
  for (let y = 338; y <= 582; y += 12.2) scale.push({ y, major: det.some((d) => Math.abs(d - y) < 6) });
  const sans = (size: number) => font(faces.sans, size);
  return (
    <>
      {[150, 780].map((x) => (
        <Group key={x}>
          <RoundedRect x={x} y={6} width={70} height={26} r={4} color="#0b0b0c" />
          <RoundedRect x={x + 8} y={9} width={54} height={3} r={1.5} color="#fff" opacity={0.08} />
        </Group>
      ))}
      <RoundedRect rect={plinth}>
        <LinearGradient start={vec(0, 20)} end={vec(300, 760)} colors={[deck.plinthTop, deck.plinthBottom]} />
      </RoundedRect>
      <Grain opacity={0.35} freq={freq} clip={plinth} />
      <RoundedRect x={0.75} y={20.75} width={998.5} height={738.5} r={15.5} color={deck.edgeHighlight} style="stroke" strokeWidth={1.5} />
      <RoundedRect x={12} y={22} width={976} height={2} r={1} color="#fff" opacity={0.06} />

      <Circle cx={95} cy={110} r={44} color={deck.well} />
      <Circle cx={95} cy={110} r={44} color="#fff" opacity={0.06} style="stroke" strokeWidth={1} />
      <Circle cx={640} cy={92} r={15} color="#060606" />
      <Dark cx={640} cy={92} r={9} />

      <Circle cx={C.x} cy={C.y + 3} r={342} color="#000" opacity={0.6} />
      <Circle cx={C.x} cy={C.y} r={platter.rimOuter} color={deck.rim} />
      <Path path={dots.build()} color={deck.strobeDot} />
      <Group clip={rim}>
        <Circle cx={138} cy={578} r={60}>
          <RadialGradient c={vec(138, 578)} r={60} colors={['rgba(255,42,26,.85)', 'rgba(255,42,26,.3)', 'rgba(255,42,26,0)']} />
        </Circle>
      </Group>
      <Circle cx={C.x} cy={C.y} r={337} color={deck.rimRing} style="stroke" strokeWidth={2} />
      <Circle cx={C.x} cy={C.y} r={301} color="#bdbdbd" style="stroke" strokeWidth={1.5} />
      <Circle cx={C.x} cy={C.y} r={platter.rimInner} color={deck.mat} />
      <Grain opacity={0.25} freq={freq} clip={Skia.PathBuilder.Make().addCircle(C.x, C.y, platter.rimInner).build()} />
      {/* record edge and its soft shadow on the mat (prototype .rec box-shadow) */}
      <Circle cx={C.x} cy={C.y + 4} r={RECORD_R} color="rgba(0,0,0,.6)"><BlurMask blur={5} style="normal" /></Circle>
      <Circle cx={C.x} cy={C.y} r={RECORD_R + 1.5} color="#000" />

      <Circle cx={832} cy={180} r={108} color="#000" opacity={0.5} />
      <Circle cx={830} cy={175} r={106} color="#101011" />
      <Circle cx={830} cy={175} r={106} color="#fff" opacity={0.06} style="stroke" strokeWidth={1} />
      <Dark cx={830} cy={175} r={72} />
      <Circle cx={830} cy={175} r={72} color="#000" style="stroke" strokeWidth={3} />
      {ticks.map((t, k) => <Line key={k} p1={t.p1} p2={t.p2} color="#8a8a8a" strokeWidth={1.5} />)}
      <RoundedRect x={805} y={523} width={24} height={26} r={4} color="#0a0a0a" />
      <Path path="M807 529 q10 -10 20 0" color="#666" style="stroke" strokeWidth={3} />

      <RoundedRect x={slider.x} y={slider.y} width={slider.w} height={slider.h} r={6} color={deck.well} />
      <RoundedRect x={940} y={334} width={10} height={252} r={5} color="#000" />
      <RoundedRect x={slider.x} y={slider.y} width={slider.w} height={slider.h} r={6} color="#fff" opacity={0.07} style="stroke" strokeWidth={1} />
      {scale.map(({ y, major }) => (
        <Line key={y} p1={vec(major ? 906 : 913, y)} p2={vec(922, y)} color="#7a7a7a" strokeWidth={1.4} opacity={major ? 1 : 0.6} />
      ))}
      {det.map((y) => <Line key={y} p1={vec(900, y)} p2={vec(922, y)} color="#cfcfcf" strokeWidth={1.4} />)}
      <SpacedText font={sans(10)} text="RECORD" x={945} y={618} anchor="middle" spacing={2.4} color={deck.engraving} />
      <SpacedText font={sans(9)} text="CRACKLE" x={945} y={712} anchor="middle" spacing={1.6} color={deck.engraving} />

      <Well x={22} y={650} w={136} h={88} />
      <Well x={640} y={688} w={154} h={50} />
      <SpacedText font={font(faces.serif, 17)} text="Model 33" x={215} y={747} anchor="middle" color="#d8d0c4" opacity={0.55} />
      <SpacedText font={sans(8)} text="DIRECT DRIVE" x={300} y={746} anchor="middle" spacing={2.2} color="#8a8a8a" />
    </>
  );
}
