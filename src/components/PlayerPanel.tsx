import { StyleSheet, Text, View } from 'react-native';

import { DeckPhase } from '@/hooks/use-deck';
import { Settings } from '@/hooks/use-settings';
import { MusicSource, TrackState } from '@/sources/types';
import { Mood, MoodName, moods } from '@/theme/tokens';

import { QueueItem, QueueList } from './QueueList';
import { SeekBar } from './SeekBar';
import { Seg } from './Seg';
import { Sleeve } from './Sleeve';
import { Transport } from './Transport';

interface Props {
  source: MusicSource;
  track: TrackState;
  /** Live progress in ms (re-rendered by the parent while playing). */
  progressMs: number;
  phase: DeckPhase;
  settings: Settings;
  focus: boolean;
  queue?: { items: readonly QueueItem[]; current: number; onSelect: (i: number) => void; heading: string; note: string };
  onSettings: (patch: Partial<Settings>) => void;
  onFocus: (on: boolean) => void;
  onToggle: () => void;
}

const kicker = { rest: 'Now on the deck', dropping: 'Cueing…', playing: 'Now playing', lifting: 'Now on the deck' } as const;

export function PlayerPanel({ source, track, progressMs, phase, settings, focus, queue, onSettings, onFocus, onToggle }: Props) {
  const mood: Mood = moods[settings.mood];
  const brass = mood.brass;
  const on = phase === 'playing' || phase === 'dropping';
  return (
    <View style={styles.panel}>
      <View style={styles.np}>
        <Sleeve track={track} mood={mood} playing={on} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.kicker, { color: brass }]}>{kicker[phase]}</Text>
          <Text style={styles.title}>{track.track}</Text>
          <Text style={styles.sub}>{track.artist} · {track.album}</Text>
        </View>
      </View>
      <SeekBar progressMs={progressMs} durationMs={track.durationMs} brass={brass} onSeek={source.seek} />
      <Transport playing={on} brass={brass} onPrevious={source.previous} onToggle={onToggle} onNext={source.next} />
      <View style={styles.rows}>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Mood</Text>
          <Seg label="Mood" brass={brass} items={(Object.keys(moods) as MoodName[]).map((m) => ({ label: moods[m].name, pressed: settings.mood === m, onPress: () => onSettings({ mood: m }) }))} />
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Speed</Text>
          <Seg label="Speed" brass={brass} items={[{ label: '33⅓', pressed: settings.rpm === 33, onPress: () => onSettings({ rpm: 33 }) }, { label: '45', pressed: settings.rpm === 45, onPress: () => onSettings({ rpm: 45 }) }]} />
          <Seg label="Options" brass={brass} items={[{ label: 'Crackle', pressed: settings.crackle, onPress: () => onSettings({ crackle: !settings.crackle }) }, { label: 'Focus', pressed: focus, onPress: () => onFocus(true) }]} />
        </View>
      </View>
      {queue && (
        <>
          <View style={styles.lh}><Text style={styles.rowLabel}>{queue.heading}</Text><Text style={styles.rowLabel}>fictional · no audio</Text></View>
          <QueueList items={queue.items} current={queue.current} mood={mood} onSelect={queue.onSelect} />
          <Text style={styles.note}>{queue.note}</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: 18, padding: 24, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(255,200,140,.14)', backgroundColor: 'rgba(24,16,11,.78)', boxShadow: '0 30px 60px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,220,180,.08)' },
  np: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  kicker: { fontSize: 11, letterSpacing: 2.6, textTransform: 'uppercase', marginBottom: 4 },
  title: { fontFamily: 'Fraunces_500Medium_Italic', fontSize: 28, lineHeight: 32, color: '#f3e7d3' },
  sub: { marginTop: 6, color: '#b3a08a', fontSize: 14 },
  rows: { gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' },
  rowLabel: { fontSize: 11, letterSpacing: 2.2, textTransform: 'uppercase', color: '#b3a08a' },
  lh: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: 'rgba(255,200,140,.14)', paddingTop: 14 },
  note: { fontSize: 13, lineHeight: 19, color: '#b3a08a' },
});
