import { Circle, Group, LinearGradient, Path, Rect, RoundedRect, vec } from '@shopify/react-native-skia';

// Drawn in arm space: pivot at (0, 0), stylus at (490, 0). ARM_BOX is the area to bake.
export const ARM_BOX = { x: -160, y: -60, width: 700, height: 130 };
const TUBE = 'M0 0 C120 -6 200 30 300 28 C380 26 420 8 447 15';
const HEAD = [{ translateX: 444.9 }, { translateY: 16.4 }, { rotate: (-20 * Math.PI) / 180 }];

/** Black silhouette for the separate, blurred shadow layer. */
export function ArmSilhouette() {
  return (
    <>
      <Rect x={-140} y={-25} width={66} height={50} color="#000" />
      <Rect x={-78} y={-6} width={80} height={12} color="#000" />
      <Path path={TUBE} color="#000" style="stroke" strokeWidth={10} />
      <Group transform={HEAD}>
        <RoundedRect x={-6} y={-17} width={72} height={34} r={4} color="#000" />
      </Group>
    </>
  );
}

/** Counterweight, gimbal, black S-tube, collar, headshell with finger lift and cartridge. */
export function ArmShape() {
  return (
    <>
      <RoundedRect x={-140} y={-25} width={66} height={50} r={8}>
        <LinearGradient start={vec(0, -25)} end={vec(0, 25)} colors={['#555', '#e4e4e4', '#4c4c4c', '#1c1c1c']} positions={[0, 0.35, 0.7, 1]} />
      </RoundedRect>
      {[0, 1, 2, 3, 4, 5].map((i) => <Rect key={i} x={-134 + i * 10} y={-25} width={1.6} height={50} color="#000" opacity={0.35} />)}
      <RoundedRect x={-150} y={-14} width={12} height={28} r={3} color="#1a1a1a" />
      <RoundedRect x={-78} y={-6} width={80} height={12} r={3} color="#1c1c1d" />
      <Circle cx={0} cy={0} r={30} color="#141415" />
      <Circle cx={0} cy={0} r={30} color="#3a3a3a" style="stroke" strokeWidth={2} />
      <RoundedRect x={-12} y={-36} width={24} height={72} r={6} color="#1d1d1e" />
      <RoundedRect x={-12} y={-36} width={24} height={72} r={6} color="#000" style="stroke" strokeWidth={1} />
      <Circle cx={0} cy={0} r={8} color="#9a9a9a" />
      <Path path={TUBE} color="#0c0c0c" style="stroke" strokeWidth={11} strokeCap="round" />
      <Path path={TUBE} color="#2d2d2f" style="stroke" strokeWidth={8} strokeCap="round" />
      <Group transform={[{ translateY: -2.2 }]}>
        <Path path={TUBE} color="#fff" opacity={0.28} style="stroke" strokeWidth={2} />
      </Group>
      <Group origin={vec(421, 11)} transform={[{ rotate: (8 * Math.PI) / 180 }]}>
        <RoundedRect x={410} y={3} width={22} height={16} r={3} color="#bdbdbd" />
      </Group>
      <Group transform={HEAD}>
        <Path path="M8 -17 L-4 -34 L-22 -36" color="#cfcfcf" style="stroke" strokeWidth={3} strokeCap="round" strokeJoin="round" />
        <RoundedRect x={-6} y={-17} width={72} height={34} r={4}>
          <LinearGradient start={vec(0, -17)} end={vec(0, 17)} colors={['#3a3a3c', '#111']} />
        </RoundedRect>
        <RoundedRect x={-6} y={-17} width={72} height={34} r={4} color="#000" style="stroke" strokeWidth={1} />
        <RoundedRect x={-4} y={-16} width={68} height={3} r={1.5} color="#fff" opacity={0.14} />
        <RoundedRect x={20} y={-12} width={40} height={24} r={3} color="#0b0b0b" />
        <RoundedRect x={20} y={-12} width={40} height={24} r={3} color="#2a2a2a" style="stroke" strokeWidth={1} />
        <Circle cx={40} cy={0} r={6.5} color="#bfbfbf" style="stroke" strokeWidth={1.4} />
        <Path path="M36 3 L40 -3 L44 3" color="#bfbfbf" style="stroke" strokeWidth={1.2} />
        <Circle cx={7} cy={-9} r={2.2} color="#8a8a8a" />
        <Circle cx={7} cy={9} r={2.2} color="#8a8a8a" />
      </Group>
    </>
  );
}
