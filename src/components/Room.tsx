import { BlurMask, Canvas, Group, LinearGradient, RadialGradient, Rect, RoundedRect, vec } from '@shopify/react-native-skia';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { room } from '@/theme/tokens';

// Skia's web Canvas puts `style` straight on the DOM node (needs a plain object) and ignores `pointerEvents`,
// so the canvas sits in a View that lets touches through.
const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;
const t = (c: string) => c.replace(/[\d.]+\)$/, '0)');

/** CSS radial-gradient(rx ry at x y): an ellipse made by scaling a circle. */
function Ellipse({ x, y, rx, ry, colors, positions, w, h }: { x: number; y: number; rx: number; ry: number; colors: string[]; positions: number[]; w: number; h: number }) {
  const sy = ry / rx;
  return (
    <Group transform={[{ translateX: x }, { translateY: y }, { scaleY: sy }]}>
      <Rect x={-x} y={-y / sy} width={w} height={h / sy}>
        <RadialGradient c={vec(0, 0)} r={rx} colors={colors} positions={positions} />
      </Rect>
    </Group>
  );
}

// Faint wood streaks: repeating-linear-gradient(176deg, …) with a 29px period.
const a = (176 * Math.PI) / 180, dir = vec(Math.sin(a) * 29, -Math.cos(a) * 29);
const streaks: [number, string][] = [[0, 'rgba(255,220,180,.018)'], [3, 'rgba(255,220,180,.018)'], [3, 'rgba(0,0,0,0)'], [11, 'rgba(0,0,0,0)'],
  [11, 'rgba(0,0,0,.05)'], [13, 'rgba(0,0,0,.05)'], [13, 'rgba(0,0,0,0)'], [29, 'rgba(0,0,0,0)']];

/** The table: warm lamp glow top-left, fainter glow bottom-right, wood streaks, vignette, and the deck's shadow. */
export function Room({ deck }: { deck: { left: number; top: number; width: number } }) {
  const { width: w, height: h } = useWindowDimensions();
  const u = deck.width / 1000;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Canvas style={fill}>
        <Rect x={0} y={0} width={w} height={h} color={room.background} />
        <Ellipse x={0.12 * w} y={0.08 * h} rx={0.6 * w} ry={0.55 * h} colors={[room.lampGlow, t(room.lampGlow)]} positions={[0, 0.7]} w={w} h={h} />
        <Ellipse x={0.96 * w} y={0.96 * h} rx={0.45 * w} ry={0.45 * h} colors={[room.fillGlow, t(room.fillGlow)]} positions={[0, 0.7]} w={w} h={h} />
        <Rect x={0} y={0} width={w} height={h}>
          <LinearGradient start={vec(0, 0)} end={dir} mode="repeat" colors={streaks.map(([, c]) => c)} positions={streaks.map(([p]) => p / 29)} />
        </Rect>
        <Rect x={0} y={0} width={w} height={h}>
          <LinearGradient start={vec(0, 0)} end={vec(0, h)} colors={['rgba(255,255,255,.02)', 'rgba(0,0,0,.35)']} />
        </Rect>
        <Ellipse x={0.45 * w} y={0.45 * h} rx={1.2 * w} ry={h} colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.6)']} positions={[0, 0.55, 1]} w={w} h={h} />
        {/* the deck's drop shadow on the table: drop-shadow(0 30u 34u rgba(0,0,0,.7)) */}
        <RoundedRect x={deck.left} y={deck.top + 50 * u} width={deck.width} height={740 * u} r={16 * u} color="rgba(0,0,0,.7)">
          <BlurMask blur={17 * u} style="normal" />
        </RoundedRect>
      </Canvas>
    </View>
  );
}
