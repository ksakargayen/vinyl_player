import { Circle, RadialGradient, vec } from '@shopify/react-native-skia';

/** Chrome knob: soft shadow plus the prototype's knobG gradient (white highlight to dark edge). */
export function Chrome({ cx, cy, r, shadow = true }: { cx: number; cy: number; r: number; shadow?: boolean }) {
  return (
    <>
      {shadow && <Circle cx={cx + 3} cy={cy + 3} r={r + 2} color="#000" opacity={0.45} />}
      <Circle cx={cx} cy={cy} r={r}>
        <RadialGradient c={vec(cx - r + 0.7 * r, cy - r + 0.6 * r)} r={1.6 * r}
          colors={['#fff', '#bdb6ac', '#46423c']} positions={[0, 0.45, 1]} />
      </Circle>
    </>
  );
}
