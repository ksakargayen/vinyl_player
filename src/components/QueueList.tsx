import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Mood } from '@/theme/tokens';

export interface QueueItem {
  track: string;
  artist: string;
  seconds: number;
  colors: readonly [string, string];
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function QueueList({ items, current, mood, onSelect }: { items: readonly QueueItem[]; current: number; mood: Mood; onSelect: (i: number) => void }) {
  return (
    <View style={{ gap: 2 }}>
      {items.map((t, i) => (
        <Pressable key={t.track} accessibilityRole="button" accessibilityState={{ selected: i === current }} onPress={() => onSelect(i)}
          style={[styles.row, i === current && { backgroundColor: 'rgba(255,190,120,.09)' }]}>
          <View style={[styles.thumb, { backgroundImage: `linear-gradient(140deg, ${t.colors[0]}, ${t.colors[1]})` }]} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, i === current && { color: mood.brass }]}>{t.track}</Text>
            <Text style={styles.sub}>{t.artist}</Text>
          </View>
          <Text style={styles.sub}>{fmt(t.seconds)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, minHeight: 54, borderRadius: 12 },
  thumb: { width: 38, height: 38, borderRadius: 4 },
  title: { color: '#f3e7d3', fontWeight: '600', fontSize: 15 },
  sub: { color: '#b3a08a', fontSize: 13 },
});
