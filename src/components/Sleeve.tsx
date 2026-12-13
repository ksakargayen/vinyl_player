import { Canvas, Group, Skia } from '@shopify/react-native-skia';
import { PixelRatio, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, withTiming } from 'react-native-reanimated';

import { motion } from '@/theme/tokens';

import { Faces } from './deck/faces';
import { Art, SleeveArt, SleeveOverlay } from './deck/SleeveArt';

const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;

interface Props {
  left: number;
  top: number;
  size: number;
  rotateDeg: number;
  /** How far to slide (px, along the tilted x axis) to get fully off-screen during a change. */
  outX: number;
  out: boolean;
  art: Art | null;
  faces: Faces;
}

/** The album sleeve, tilted and fully visible. Slides off-screen while the record changes. */
export function Sleeve({ left, top, size, rotateDeg, outX, out, art, faces }: Props) {
  const reduced = useReducedMotion();
  const slide = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${rotateDeg}deg` },
      { translateX: withTiming(out ? outX : 0, { duration: reduced ? 0 : motion.sleeveSlideMs, easing: Easing.bezier(0.2, 0.8, 0.2, 1) }) },
    ],
  }));
  const s = size / 600;
  return (
    <Animated.View accessible accessibilityLabel="Record sleeve" style={[styles.sleeve, { left, top, width: size, height: size }, slide]}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Canvas style={fill}>
          <Group transform={[{ scale: s }]} clip={Skia.RRectXY(Skia.XYWHRect(0, 0, 600, 600), 3 / s, 3 / s)}>
            {art && <SleeveArt art={art} faces={faces} px={s * PixelRatio.get()} />}
            <SleeveOverlay />
          </Group>
        </Canvas>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sleeve: { position: 'absolute', borderRadius: 3, backgroundColor: '#121212', boxShadow: '0 30px 60px rgba(0,0,0,.6), 0 8px 18px rgba(0,0,0,.45)' },
});
