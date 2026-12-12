import { Canvas, Group, Skia } from '@shopify/react-native-skia';
import { Pressable, View } from 'react-native';
import { SharedValue } from 'react-native-reanimated';

import { TrackState } from '@/sources/types';
import { H, W } from '@/theme/geometry';
import { Mood } from '@/theme/tokens';

import { Arm } from './turntable/Arm';
import { Controls } from './turntable/Controls';
import { Overlay } from './turntable/Overlay';
import { Plinth } from './turntable/Plinth';
import { Record } from './turntable/Record';

interface Props {
  width: number;
  mood: SharedValue<Mood>;
  track: TrackState;
  rpm: 33 | 45;
  angle: SharedValue<number>;
  armDeg: SharedValue<number>;
  lift: SharedValue<number>;
  spinTarget: SharedValue<number>;
  onToggle: () => void;
}

const frame = Skia.RRectXY(Skia.XYWHRect(0, 0, W, H), 26, 26);

export function Turntable({ width, mood, track, rpm, angle, armDeg, lift, spinTarget, onToggle }: Props) {
  const scale = width / W;
  const height = H * scale;
  return (
    <View style={{ width, height, borderRadius: 26 * scale, boxShadow: '0 50px 90px rgba(0,0,0,.65), 0 12px 30px rgba(0,0,0,.5)' }}>
      <Canvas style={{ width, height }}>
        <Group transform={[{ scale }]} clip={frame}>
          <Plinth mood={mood} />
          <Controls rpm={rpm} spinTarget={spinTarget} />
          <Record mood={mood} angle={angle} track={track} />
          <Arm armDeg={armDeg} lift={lift} />
          <Overlay mood={mood} />
        </Group>
      </Canvas>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Record: tap to play or pause"
        onPress={onToggle}
        style={{ position: 'absolute', left: 8.594 * width / 100, top: 8.654 * height / 100, width: 0.67188 * width, height: 0.82692 * height, borderRadius: 999 }}
      />
    </View>
  );
}
