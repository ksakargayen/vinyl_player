import { Group, LinearGradient, RadialGradient, Rect, vec } from '@shopify/react-native-skia';
import { SharedValue, useDerivedValue } from 'react-native-reanimated';

import { H, W } from '@/theme/geometry';
import { Mood } from '@/theme/tokens';

// CSS linear-gradient(118deg): gradient line through the centre, long enough to touch the corners.
const a = (118 * Math.PI) / 180;
const [ux, uy] = [Math.sin(a), -Math.cos(a)];
const half = (Math.abs(W * ux) + Math.abs(H * uy)) / 2;
const start = vec(W / 2 - ux * half, H / 2 - uy * half);
const end = vec(W / 2 + ux * half, H / 2 + uy * half);
const pos = [0, 0.16, 0.16, 0.29, 0.29, 0.35, 0.35, 0.4, 0.4, 1];

/** Window-light stripes, warm glint and vignette, over the whole deck. */
export function Overlay({ mood }: { mood: SharedValue<Mood> }) {
  const stripes = useDerivedValue(() => {
    const r = mood.value.ray, t = r.replace(/[\d.]+\)$/, '0)');
    return [t, t, r, r, t, t, r, r, t, t];
  });
  const glint = useDerivedValue(() => [mood.value.ray, mood.value.ray.replace(/[\d.]+\)$/, '0)')]);
  return (
    <>
      <Rect x={0} y={0} width={W} height={H} blendMode="softLight">
        <LinearGradient start={start} end={end} colors={stripes} positions={pos} />
      </Rect>
      <Group transform={[{ translateX: 0.78 * W }, { translateY: 0.12 * H }, { scaleY: (0.32 * H) / (0.38 * W) }]} blendMode="screen" opacity={0.55}>
        <Rect x={-2000} y={-2000} width={4000} height={4000}>
          <RadialGradient c={vec(0, 0)} r={0.38 * W} colors={glint} positions={[0, 0.7]} />
        </Rect>
      </Group>
      <Group transform={[{ translateX: 0.32 * W }, { translateY: 0.28 * H }, { scaleY: (0.95 * H) / (1.25 * W) }]}>
        <Rect x={-2000} y={-2000} width={4000} height={4000}>
          <RadialGradient c={vec(0, 0)} r={1.25 * W} colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.6)']} positions={[0, 0.48, 1]} />
        </Rect>
      </Group>
    </>
  );
}
