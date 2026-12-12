import { useRef } from 'react';
import { GestureResponderEvent, StyleSheet, Text, View } from 'react-native';

const fmt = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

interface Props {
  progressMs: number;
  durationMs: number;
  brass: string;
  onSeek: (ms: number) => void;
}

export function SeekBar({ progressMs, durationMs, brass, onSeek }: Props) {
  const width = useRef(1);
  const seek = (e: GestureResponderEvent) =>
    onSeek(Math.max(0, Math.min(1, e.nativeEvent.locationX / width.current)) * durationMs);
  const f = durationMs ? Math.min(1, progressMs / durationMs) : 0;
  return (
    <View style={styles.row}>
      <Text style={styles.time}>{fmt(progressMs)}</Text>
      <View
        accessibilityRole="adjustable"
        accessibilityLabel="Seek"
        accessibilityValue={{ min: 0, max: durationMs, now: Math.round(progressMs) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onSeek(progressMs + (e.nativeEvent.actionName === 'increment' ? 5000 : -5000))}
        onLayout={(e) => (width.current = e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderGrant={seek}
        onResponderMove={seek}
        style={styles.hit}
      >
        <View pointerEvents="none" style={styles.track}><View style={{ width: `${f * 100}%`, height: 4, backgroundColor: brass, borderRadius: 2 }} /></View>
        <View pointerEvents="none" style={[styles.thumb, { left: `${f * 100}%`, backgroundColor: brass }]} />
      </View>
      <Text style={styles.time}>{fmt(durationMs)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  time: { color: '#b3a08a', fontSize: 13, fontVariant: ['tabular-nums'], minWidth: 34 },
  hit: { flex: 1, height: 44, justifyContent: 'center' },
  track: { height: 4, borderRadius: 2, backgroundColor: 'rgba(255,220,180,.2)' },
  thumb: { position: 'absolute', width: 16, height: 16, borderRadius: 8, marginLeft: -8, top: 14 },
});
