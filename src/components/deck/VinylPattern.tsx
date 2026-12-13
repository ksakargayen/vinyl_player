import { Blur, Circle, DisplacementMap, FractalNoise, Group, Oval, Paint, RadialGradient, vec } from '@shopify/react-native-skia';

import { hsl, Palette } from '@/theme/color';
import { record, RecordDesign } from '@/theme/tokens';

/** Deterministic random numbers, so the same track + design always looks the same. */
export function seeded(n: number) {
  let x = n * 9301 + 49297;
  return () => {
    x = (x * 9301 + 49297) % 233280;
    return x / 233280;
  };
}

interface Props {
  design: RecordDesign;
  palette: Palette;
  seed: number;
}

/** The vinyl's colour and pattern, drawn in a 100 x 100 box (prototype drawVinyl). */
export function VinylPattern({ design, palette, seed }: Props) {
  const A = palette.a;
  const r = seeded(seed);
  const classic = design === 'classic';
  const stops = classic ? record.classic : [hsl(A, 0.12), hsl(A), hsl(A, -0.12)];
  return (
    <>
      <Circle cx={50} cy={50} r={50}>
        <RadialGradient c={vec(42, 38)} r={62} colors={stops} positions={[0, 0.55, 1]} />
      </Circle>
      {classic && <Circle cx={50} cy={50} r={49.6} color="#fff" opacity={0.08} style="stroke" strokeWidth={0.5} />}
      {design === 'marble' && <Marble palette={palette} r={r} seed={seed} />}
      {design === 'splatter' && <Splatter palette={palette} r={r} />}
    </>
  );
}

function Marble({ palette: { a: A, b: B }, r, seed }: { palette: Palette; r: () => number; seed: number }) {
  const cols = [hsl(B), hsl(A, -0.16), record.cream, hsl(B, 0.12), hsl(A, 0.18)];
  const blobs = Array.from({ length: 34 }, (_, k) => {
    const a = r() * 2 * Math.PI, rr = 8 + Math.sqrt(r()) * 44;
    const cx = 50 + rr * Math.cos(a), cy = 50 + rr * Math.sin(a);
    const rx = 8 + r() * 22, ry = 1.2 + r() * 4.5;
    const rot = a + Math.PI / 2 + ((r() * 30 - 15) * Math.PI) / 180;
    return { cx, cy, rx, ry, rot, color: cols[k % cols.length], opacity: 0.55 + r() * 0.4 };
  });
  // Fractal-noise displacement turns the ellipses into swirls.
  const filter = (
    <Paint>
      <Blur blur={0.7}>
        <DisplacementMap channelX="r" channelY="g" scale={16}>
          <FractalNoise freqX={0.06} freqY={0.06} octaves={3} seed={(seed % 97) + 1} />
        </DisplacementMap>
      </Blur>
    </Paint>
  );
  return (
    <Group clip={{ x: 0, y: 0, width: 100, height: 100 }}>
      <Group layer={filter}>
        {blobs.map((b, k) => (
          <Group key={k} transform={[{ translateX: b.cx }, { translateY: b.cy }, { rotate: b.rot }]}>
            <Oval x={-b.rx} y={-b.ry} width={2 * b.rx} height={2 * b.ry} color={b.color} opacity={b.opacity} />
          </Group>
        ))}
      </Group>
    </Group>
  );
}

function Splatter({ palette: { b: B }, r }: { palette: Palette; r: () => number }) {
  const cols = [hsl(B), hsl(B, 0.12), 'hsl(40,35%,94%)', record.ink];
  const drops: { x: number; y: number; r: number; color: string }[] = [];
  for (let k = 0; k < 40; k++) {
    const a = r() * 2 * Math.PI, rr = 17 + Math.sqrt(r()) * 31;
    const x = 50 + rr * Math.cos(a), y = 50 + rr * Math.sin(a), color = cols[k % cols.length];
    const sz = 0.4 + Math.pow(r(), 2.2) * 3.6;
    drops.push({ x, y, r: sz, color });
    for (let j = 0; j < 5; j++) {
      const b = r() * 2 * Math.PI, d = sz + r() * sz * 2.4;
      drops.push({ x: x + d * Math.cos(b), y: y + d * Math.sin(b), r: 0.15 + r() * sz * 0.32, color });
    }
  }
  return <>{drops.map((d, k) => <Circle key={k} cx={d.x} cy={d.y} r={d.r} color={d.color} />)}</>;
}
