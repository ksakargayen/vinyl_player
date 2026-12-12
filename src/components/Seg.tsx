import { Pressable, StyleSheet, Text, View } from 'react-native';

export interface SegItem {
  label: string;
  pressed: boolean;
  onPress: () => void;
}

/** Pill-shaped button group with a brass-filled active item (44pt targets). */
export function Seg({ items, brass, label }: { items: SegItem[]; brass: string; label: string }) {
  return (
    <View accessibilityRole="toolbar" accessibilityLabel={label} style={styles.seg}>
      {items.map((it) => (
        <Pressable key={it.label} accessibilityRole="button" accessibilityState={{ selected: it.pressed }}
          onPress={it.onPress} style={[styles.item, it.pressed && { backgroundColor: brass }]}>
          <Text style={[styles.text, it.pressed && styles.on]}>{it.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  seg: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: 'rgba(0,0,0,.3)', borderColor: 'rgba(255,200,140,.14)', borderWidth: 1, borderRadius: 999, padding: 3 },
  item: { minHeight: 44, minWidth: 44, paddingHorizontal: 14, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  text: { color: '#b3a08a', fontSize: 14 },
  on: { color: '#2a1a0a', fontWeight: '600' },
});
