import { Blur, Circle, ColorMatrix, FractalNoise, Group, LinearGradient, Paint, RadialGradient, Rect, RoundedRect, vec } from '@shopify/react-native-skia';
import { SharedValue, useDerivedValue } from 'react-native-reanimated';

import { C, H, W } from '@/theme/geometry';
import { Mood } from '@/theme/tokens';

import { Chrome } from './Chrome';

const wood = [0, 0, 0, 0, 0.04, 0, 0, 0, 0, 0.02, 0, 0, 0, 0, 0.01, 2, 0, 0, 0, -0.85];

/** Wood/lacquer plinth, plate, platter and its strobe ring. */
export function Plinth({ mood }: { mood: SharedValue<Mood> }) {
  const colors = useDerivedValue(() => [mood.value.plinthTop, mood.value.plinthBottom]);
  const plate = useDerivedValue(() => mood.value.plate);
  const strobe = Array.from({ length: 120 }, (_, k) => k * 3 * Math.PI / 180);
  return (
    <>
      <Rect x={0} y={0} width={W} height={H}>
        <LinearGradient start={vec(0, 0)} end={vec(W * 0.4, H)} colors={colors} />
      </Rect>
      <Group layer={<Paint><ColorMatrix matrix={wood} /></Paint>}>
        <Rect x={0} y={0} width={W} height={H}>
          <FractalNoise freqX={0.0035} freqY={0.11} octaves={3} seed={4} />
        </Rect>
      </Group>
      <RoundedRect x={16} y={16} width={608} height={488} r={14} color={plate} />
      <RoundedRect x={16.5} y={16.5} width={607} height={487} r={14} color="#fff" opacity={0.08} style="stroke" strokeWidth={1} />
      <Rect x={0} y={0} width={W} height={H}>
        <LinearGradient start={vec(0, 0)} end={vec(0, H)}
          colors={['rgba(255,255,255,.2)', 'rgba(255,255,255,0)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.5)']}
          positions={[0, 0.06, 0.93, 1]} />
      </Rect>
      <Circle cx={C.x + 8} cy={C.y + 12} r={230} color="#000" opacity={0.7}><Blur blur={9} /></Circle>
      <Circle cx={C.x} cy={C.y} r={226}>
        <RadialGradient c={vec(C.x, C.y)} r={226}
          colors={['#26221e', '#26221e', '#e2dcd2', '#7a746c', '#161311']} positions={[0, 0.93, 0.952, 0.972, 1]} />
      </Circle>
      {strobe.map((a, k) => (
        <Circle key={k} cx={C.x + 220.5 * Math.cos(a)} cy={C.y + 220.5 * Math.sin(a)} r={1.15} color="#fff" opacity={0.5} />
      ))}
      <Chrome cx={613} cy={160} r={8} shadow={false} />
    </>
  );
}
