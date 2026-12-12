import { Circle, FillType, Group, Image, Path, RadialGradient, Skia, SweepGradient, Blur, useImage, vec } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { SharedValue, useDerivedValue } from 'react-native-reanimated';

import { TrackState } from '@/sources/types';
import { C, LABEL_R, RECORD_R as R } from '@/theme/geometry';
import { Mood } from '@/theme/tokens';

import { advance, SpacedText } from './SpacedText';
import { useFraunces } from './fraunces';

const deg = Math.PI / 180;
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const ringText = 'SIDE A · 33⅓ RPM · STEREO · LONG PLAYING · HOUSE RECORDS ·';

function rings(from: number, to: number, step: number) {
  const p = Skia.PathBuilder.Make();
  for (let r = from; r < to; r += step) p.addCircle(C.x, C.y, r);
  return p.build();
}

// Deterministic so the dust does not jump on re-render.
function dust() {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 30 }, () => {
    const r = (0.195 + rnd() * 0.275) * 2 * R, a = rnd() * Math.PI * 2;
    return { x: C.x + r * Math.cos(a), y: C.y + r * Math.sin(a), o: 0.25 + rnd() * 0.6, big: rnd() >= 0.3 };
  });
}

interface Props {
  mood: SharedValue<Mood>;
  angle: SharedValue<number>;
  track: TrackState;
}

/** Grooved record with label, spinning under a static sheen. */
export function Record({ mood, angle, track }: Props) {
  const body = useMemo(() => rings(R * 0.54, R * 0.956, 2), []);
  const paper = useMemo(() => rings(1, LABEL_R, 3), []);
  const specks = useMemo(() => dust(), []);
  const sheenClip = useMemo(() => {
    return Skia.PathBuilder.Make().addCircle(C.x, C.y, R).addCircle(C.x, C.y, R * 0.54).setFillType(FillType.EvenOdd).build();
  }, []);

  const artClip = useMemo(() => Skia.PathBuilder.Make().addCircle(C.x, C.y, LABEL_R - 6).build(), []);

  const rotate = useDerivedValue(() => [{ rotate: angle.value * deg }]);
  const lblColors = useDerivedValue(() => [mood.value.labelHighlight, mood.value.paper]);
  const ring = useDerivedValue(() => mood.value.labelRing);
  const ink = useDerivedValue(() => mood.value.labelInk);
  const sheenA = useDerivedValue(() => {
    const s = mood.value.sheen, t = s.replace(/[\d.]+\)$/, '0)');
    return [t, t, s, t, t, s, t, t];
  });
  const sheenB = useDerivedValue(() => {
    const w = 'rgba(255,220,180,.1)', t = 'rgba(255,220,180,0)';
    return [t, t, w, t, t, w, t, t];
  });
  const sheenRot = useDerivedValue(() => [{ rotate: (mood.value.sheenAngleDeg - 90) * deg }]);

  const art = useImage(track.artworkUrl ?? null);
  const title = useFraunces(14);
  const ringFont = useFraunces(8.5);
  const lbl = useMemo(() => {
    if (!ringFont) return [];
    const r = 74, spacing = 2.4;
    let at = 0;
    return [...ringText].map((ch) => {
      const w = advance(ringFont, ch);
      const a = Math.PI + (at + w / 2) / r;
      at += w + spacing;
      return { ch, w, a };
    });
  }, [ringFont]);

  return (
    <>
      <Circle cx={C.x} cy={C.y + 22} r={R} color="#000" opacity={0.55}><Blur blur={20} /></Circle>
      <Circle cx={C.x} cy={C.y} r={R + 2} color="#050505" />
      <Group origin={C} transform={rotate}>
        <Circle cx={C.x} cy={C.y} r={R} color="#0f0f11" />
        <Path path={body} color="#19191c" style="stroke" strokeWidth={1} />
        <Circle cx={C.x} cy={C.y} r={R * 0.527} color="#000" opacity={0.7} style="stroke" strokeWidth={R * 0.02} />
        <Circle cx={C.x} cy={C.y} r={R * 0.871} color="#000" opacity={0.6} style="stroke" strokeWidth={R * 0.017} />
        {specks.map((d, i) => <Circle key={i} cx={d.x} cy={d.y} r={d.big ? 1 : 0.5} color="#fff" opacity={d.o} />)}

        <Circle cx={C.x} cy={C.y} r={LABEL_R + 0.5} color="rgba(0,0,0,.4)" />
        <Circle cx={C.x} cy={C.y} r={LABEL_R}>
          <RadialGradient c={vec(C.x - LABEL_R * 0.2, C.y - LABEL_R * 0.3)} r={138} colors={lblColors} positions={[0, 0.7]} />
        </Circle>
        <Path path={paper} color="#000" opacity={0.035} style="stroke" strokeWidth={1} />
        {track.artworkUrl ? (
          <Group clip={artClip}>
            {art && <Image image={art} x={C.x - LABEL_R + 6} y={C.y - LABEL_R + 6} width={2 * LABEL_R - 12} height={2 * LABEL_R - 12} fit="cover" />}
          </Group>
        ) : (
          <Group transform={[{ translateX: C.x - LABEL_R }, { translateY: C.y - LABEL_R }, { scale: LABEL_R / 100 }]}>
            {lbl.map(({ ch, w, a }, i) => (
              <Group key={i} transform={[{ translateX: 100 }, { translateY: 100 }, { rotate: a + Math.PI / 2 }]}>
                <SpacedText font={ringFont} text={ch} x={-w / 2} y={-74} color={ink} opacity={0.75} />
              </Group>
            ))}
            <Circle cx={100} cy={100} r={60} color={ink} opacity={0.25} style="stroke" strokeWidth={1} />
            <SpacedText font={ringFont} text="SIDE A" x={100} y={78} anchor="middle" spacing={3} color={ink} opacity={0.7} />
            <SpacedText font={title} text={clip(track.track, 18)} x={100} y={132} anchor="middle" color={ink} />
            <SpacedText font={ringFont} text={track.artist.toUpperCase()} x={100} y={146} anchor="middle" spacing={1.6} color={ink} opacity={0.75} />
          </Group>
        )}
        <Circle cx={C.x} cy={C.y} r={LABEL_R - 2.5} color={ring} style="stroke" strokeWidth={5} />
        <Circle cx={C.x} cy={C.y} r={LABEL_R - 5.5} color="#000" opacity={0.2} style="stroke" strokeWidth={1} />
      </Group>

      <Group clip={sheenClip} blendMode="screen" origin={C} transform={sheenRot}>
        <Circle cx={C.x} cy={C.y} r={R}>
          <SweepGradient c={vec(C.x, C.y)} colors={sheenA} positions={[0, 14 / 360, 28 / 360, 44 / 360, 194 / 360, 208 / 360, 224 / 360, 1]} />
        </Circle>
        <Circle cx={C.x} cy={C.y} r={R}>
          <SweepGradient c={vec(C.x, C.y)} colors={sheenB} positions={[0, 4 / 360, 28 / 360, 64 / 360, 184 / 360, 208 / 360, 244 / 360, 1]} />
        </Circle>
      </Group>
    </>
  );
}
