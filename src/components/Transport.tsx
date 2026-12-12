import { Pressable, StyleSheet, View } from 'react-native';

type Icon = 'prev' | 'next' | 'play' | 'pause';

const tri = (dir: 'l' | 'r', size: number, color: string) => ({
  width: 0, height: 0, borderStyle: 'solid' as const, borderTopColor: 'transparent', borderBottomColor: 'transparent',
  borderTopWidth: size, borderBottomWidth: size,
  ...(dir === 'r' ? { borderLeftWidth: size * 1.7, borderLeftColor: color } : { borderRightWidth: size * 1.7, borderRightColor: color }),
});

function Glyph({ icon, color }: { icon: Icon; color: string }) {
  const bar = { width: 3, height: 18, backgroundColor: color, borderRadius: 1 };
  if (icon === 'pause') return <View style={{ flexDirection: 'row', gap: 6 }}><View style={[bar, { width: 5 }]} /><View style={[bar, { width: 5 }]} /></View>;
  if (icon === 'play') return <View style={[tri('r', 11, color), { marginLeft: 4 }]} />;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 1 }}>
      {icon === 'prev' && <View style={bar} />}
      <View style={tri(icon === 'prev' ? 'l' : 'r', 9, color)} />
      {icon === 'next' && <View style={bar} />}
    </View>
  );
}

function Button({ icon, label, brass, main, onPress }: { icon: Icon; label: string; brass: string; main?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => [styles.btn, main ? [styles.main, { backgroundColor: brass }] : null, pressed && { transform: [{ scale: 0.95 }] }]}>
      <Glyph icon={icon} color={main ? '#2a1a0a' : brass} />
    </Pressable>
  );
}

interface Props {
  playing: boolean;
  brass: string;
  onPrevious: () => void;
  onToggle: () => void;
  onNext: () => void;
}

export function Transport({ playing, brass, onPrevious, onToggle, onNext }: Props) {
  return (
    <View style={styles.row}>
      <Button icon="prev" label="Previous track" brass={brass} onPress={onPrevious} />
      <Button icon={playing ? 'pause' : 'play'} label={playing ? 'Pause' : 'Play'} brass={brass} main onPress={onToggle} />
      <Button icon="next" label="Next track" brass={brass} onPress={onNext} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 22 },
  btn: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: '#241a12', borderWidth: 1, borderColor: 'rgba(255,200,140,.14)', boxShadow: '0 6px 14px rgba(0,0,0,.4)' },
  main: { width: 78, height: 78, borderRadius: 39, borderWidth: 0, boxShadow: '0 10px 26px rgba(0,0,0,.5), 0 0 30px rgba(255,180,90,.18)' },
});
