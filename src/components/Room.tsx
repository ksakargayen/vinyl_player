import { Canvas, Circle, FractalNoise, Group, RadialGradient, Rect, vec } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { SharedValue, useDerivedValue, useReducedMotion, useSharedValue, withRepeat, withTiming, Easing } from 'react-native-reanimated';

import { Mood } from '@/theme/tokens';

// Skia's web Canvas puts `style` straight on the DOM node (needs a plain object) and ignores `pointerEvents`,
// so each canvas sits in a View that lets touches through.
const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;
const grainStyle = { ...fill, opacity: 0.09 };

// [left %, top %, size px]
const dots = [[8, 18, 120], [22, 70, 70], [78, 10, 90], [88, 55, 140], [60, 82, 60], [40, 8, 50], [95, 88, 80], [5, 92, 100], [70, 35, 40], [30, 45, 34]];

function Bokeh({ mood, clock, n, x, y, size }: { mood: SharedValue<Mood>; clock: SharedValue<number>; n: number; x: number; y: number; size: number }) {
  const transform = useDerivedValue(() => {
    // Triangle wave 0..1..0 over 32 s, shifted per dot, eased like the prototype's alternate drift.
    const p = (clock.value + (n * 1.7) / 16) % 2;
    const e = 0.5 - 0.5 * Math.cos(Math.PI * (p < 1 ? p : 2 - p));
    return [{ translateX: 18 * e }, { translateY: -26 * e }, { scale: 1 + 0.08 * e }];
  });
  const colors = useDerivedValue(() => [mood.value.bokeh, mood.value.bokeh.replace(/[\d.]+\)$/, '0)')]);
  const r = size / 2;
  return (
    <Group origin={vec(x, y)} transform={transform} opacity={0.45}>
      <Circle cx={x} cy={y} r={r}>
        <RadialGradient c={vec(x, y)} r={r} colors={colors} positions={[0, 0.68]} />
      </Circle>
    </Group>
  );
}

/** Dark room, lamp glow and drifting bokeh behind everything. */
export function Room({ mood }: { mood: SharedValue<Mood> }) {
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const clock = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    clock.value = withRepeat(withTiming(2, { duration: 32000, easing: Easing.linear }), -1);
  }, [reduced, clock]);

  const room = useDerivedValue(() => mood.value.room);
  const glow = useDerivedValue(() => [mood.value.glow, mood.value.glow.replace(/[\d.]+\)$/, '0)')]);
  const glow2 = useDerivedValue(() => [mood.value.glow2, mood.value.glow2.replace(/[\d.]+\)$/, '0)')]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Canvas style={fill}>
      <Rect x={0} y={0} width={width} height={height} color={room} />
      <Group transform={[{ translateX: 0.1 * width }, { translateY: 0.06 * height }, { scaleY: (0.45 * height) / (0.55 * width) }]}>
        <Rect x={-4000} y={-4000} width={8000} height={8000}>
          <RadialGradient c={vec(0, 0)} r={0.55 * width} colors={glow} positions={[0, 0.7]} />
        </Rect>
      </Group>
      <Group transform={[{ translateX: 0.95 * width }, { translateY: height }, { scaleY: (0.4 * height) / (0.45 * width) }]}>
        <Rect x={-4000} y={-4000} width={8000} height={8000}>
          <RadialGradient c={vec(0, 0)} r={0.45 * width} colors={glow2} positions={[0, 0.7]} />
        </Rect>
      </Group>
      {dots.map(([l, t, s], n) => (
        <Bokeh key={n} mood={mood} clock={clock} n={n} x={(l / 100) * width + s / 2} y={(t / 100) * height + s / 2} size={s} />
      ))}
    </Canvas>
    </View>
  );
}

/** Fine film grain over the whole screen. */
export function Grain() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Canvas style={grainStyle}>
      <Rect x={0} y={0} width={4000} height={4000} blendMode="overlay">
        <FractalNoise freqX={0.85} freqY={0.85} octaves={2} seed={1} />
      </Rect>
    </Canvas>
    </View>
  );
}
