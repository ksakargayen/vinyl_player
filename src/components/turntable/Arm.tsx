import { Blur, Circle, Shadow, Group, LinearGradient, Paint, Path, RadialGradient, RoundedRect, Rect, vec } from '@shopify/react-native-skia';
import { SharedValue, useDerivedValue } from 'react-native-reanimated';

import { C, P } from '@/theme/geometry';

const deg = Math.PI / 180;

/** Rounded rect with a top-to-bottom gradient (the prototype's tubeG / cwG). */
function Metal({ x, y, w, h, r, colors, positions }: { x: number; y: number; w: number; h: number; r: number; colors: string[]; positions: number[] }) {
  return (
    <RoundedRect x={x} y={y} width={w} height={h} r={r}>
      <LinearGradient start={vec(0, y)} end={vec(0, y + h)} colors={colors} positions={positions} />
    </RoundedRect>
  );
}

const tube = { colors: ['#8a857e', '#fff', '#a9a49c', '#3a3733'], positions: [0, 0.3, 0.55, 1] };
const weight = { colors: ['#6d6862', '#ece8e2', '#5a5650', '#262320'], positions: [0, 0.35, 0.7, 1] };

/** Chrome tonearm with counterweight, headshell and red cartridge. The shadow grows while lifted. */
export function Arm({ armDeg, lift }: { armDeg: SharedValue<number>; lift: SharedValue<number> }) {
  const rotate = useDerivedValue(() => [{ rotate: armDeg.value * deg }]);
  const dx = useDerivedValue(() => 8 + lift.value * 9);
  const dy = useDerivedValue(() => 12 + lift.value * 16);
  const blur = useDerivedValue(() => 5 + lift.value * 4);
  return (
    <>
      <Circle cx={P.x + 6} cy={P.y + 8} r={42} color="#000" opacity={0.45}><Blur blur={9} /></Circle>
      <Circle cx={P.x} cy={P.y} r={40} color="#141210" />
      <Circle cx={P.x} cy={P.y} r={40} color="#fff" opacity={0.1} style="stroke" strokeWidth={1} />
      <Circle cx={P.x} cy={P.y} r={27} color="#bdb6ac" opacity={0.85} />
      <Circle cx={P.x} cy={P.y} r={20} color="#000" opacity={0.3} style="stroke" strokeWidth={1} />
      <Circle cx={C.x + 1} cy={C.y + 2} r={7} color="#000" opacity={0.4} />
      <Circle cx={C.x} cy={C.y} r={6}>
        <RadialGradient c={vec(C.x - 2, C.y - 2)} r={8} colors={['#fff', '#9c968e', '#2a2724']} positions={[0, 0.5, 1]} />
      </Circle>
      <Group layer={<Paint><Shadow dx={dx} dy={dy} blur={blur} color="rgba(0,0,0,.55)" /></Paint>}>
        <Group transform={[{ translateX: P.x }, { translateY: P.y }]}>
          <Group transform={rotate}>
            <Metal x={-80} y={-13} w={44} h={26} r={5} {...weight} />
            {[-72, -64, -56].map((x) => <Rect key={x} x={x} y={-13} width={1.5} height={26} color="#000" opacity={0.3} />)}
            <Metal x={-36} y={-4} w={40} h={8} r={3} {...weight} />
            <Metal x={0} y={-3.5} w={284} h={7} r={3.5} {...tube} />
            <Group transform={[{ translateX: 282 }, { rotate: -24 * deg }]}>
              <Metal x={-2} y={-3.5} w={26} h={7} r={3.5} {...tube} />
            </Group>
            <Group transform={[{ translateX: 304 }, { translateY: -10 }, { rotate: 14 * deg }]}>
              <Path path="M2 -7 L-8 -17 L-14 -17" color="#d8d3cb" style="stroke" strokeWidth={2.5} strokeCap="round" strokeJoin="round" />
              <RoundedRect x={-2} y={-8} width={32} height={16} r={2.5} color="#24211d" />
              <Rect x={0} y={-8} width={30} height={2.5} color="#fff" opacity={0.2} />
              <RoundedRect x={8} y={-6} width={18} height={12} r={2} color="#c62d24" />
              <Rect x={9} y={-6} width={16} height={3} color="#fff" opacity={0.25} />
              <Rect x={25} y={-2} width={5} height={4} color="#d6b06a" />
            </Group>
          </Group>
        </Group>
      </Group>
      <Circle cx={P.x} cy={P.y} r={13}>
        <RadialGradient c={vec(P.x - 4, P.y - 4)} r={16} colors={['#fff', '#9c968e', '#2a2724']} positions={[0, 0.5, 1]} />
      </Circle>
      <Circle cx={P.x} cy={P.y} r={4.5} color="#24211d" />
    </>
  );
}
