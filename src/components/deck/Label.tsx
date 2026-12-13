import { Circle, Group, Path, RadialGradient, RoundedRect, Skia, vec } from '@shopify/react-native-skia';

import { labelInk, labelRing, Palette } from '@/theme/color';
import { LABEL_R } from '@/theme/geometry';
import { record } from '@/theme/tokens';

import { Faces, font } from './faces';
import { advance, SpacedText } from './SpacedText';

const ringText = 'SIDE A · 33⅓ RPM · STEREO · LONG PLAYING · HOUSE RECORDS ·';
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

interface Props {
  title: string;
  artist: string;
  palette: Palette;
  faces: Faces;
  /** Deck units per screen point, for the hairline paper rings. */
  pt: number;
}

/** Record label, drawn in a 200 x 200 box (the prototype's label SVG) centred on (100, 100). */
export function Label({ title, artist, palette, faces, pt }: Props) {
  const ring = labelRing(palette), ink = labelInk(palette);
  const u = 100 / LABEL_R; // label box units per deck unit
  const ringFont = font(faces.sans, 8.5);
  let at = 0;
  const glyphs = [...ringText].map((ch) => {
    const w = advance(ringFont, ch);
    const a = Math.PI + (at + w / 2) / 74;
    at += w + 2.4;
    return { ch, w, a };
  });
  // Faint paper rings every 3 screen points.
  const step = 3 * pt * u, paper = Skia.PathBuilder.Make();
  for (let r = step / 3; r < 100; r += step) paper.addCircle(100, 100, r);
  return (
    <>
      <Circle cx={100} cy={100} r={100}>
        <RadialGradient c={vec(80, 70)} r={177 * 0.7} colors={record.labelPaper} />
      </Circle>
      <Path path={paper.build()} color="#000" opacity={0.035} style="stroke" strokeWidth={pt * u} />
      {glyphs.map(({ ch, w, a }, i) => (
        <Group key={i} transform={[{ translateX: 100 }, { translateY: 100 }, { rotate: a + Math.PI / 2 }]}>
          <SpacedText font={ringFont} text={ch} x={-w / 2} y={-74} color={ink} opacity={0.75} />
        </Group>
      ))}
      <Circle cx={100} cy={100} r={60} color={ink} opacity={0.25} style="stroke" strokeWidth={1} />
      <RoundedRect x={40} y={96.5} width={120} height={7} r={3.5} color={ring} opacity={0.5} />
      <Circle cx={46} cy={100} r={5.5} color={ink} opacity={0.8} />
      <SpacedText font={font(faces.sans, 8)} text="SIDE A" x={100} y={78} anchor="middle" spacing={3} color={ink} opacity={0.7} />
      <SpacedText font={font(faces.serif, 14)} text={clip(title, 18)} x={100} y={132} anchor="middle" color={ink} />
      <SpacedText font={font(faces.sans, 7)} text={artist.toUpperCase()} x={100} y={146} anchor="middle" spacing={1.6} color={ink} opacity={0.75} />
      {/* inset ring band: 5 deck units of album colour over a 6-unit dark edge */}
      <Circle cx={100} cy={100} r={100 - 3 * u} color="#000" opacity={0.2} style="stroke" strokeWidth={6 * u} />
      <Circle cx={100} cy={100} r={100 - 2.5 * u} color={ring} style="stroke" strokeWidth={5 * u} />
    </>
  );
}
