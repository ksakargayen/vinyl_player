import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  title: string;
  confirm: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Small centred confirm box (Alert.alert does nothing on web). */
export function ConfirmDialog({ title, confirm, onConfirm, onCancel }: Props) {
  return (
    <View style={styles.backdrop}>
      <Pressable accessibilityLabel="Cancel" style={StyleSheet.absoluteFill} onPress={onCancel} />
      <View accessibilityRole="alert" style={styles.box}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.row}>
          <Pressable accessibilityRole="button" onPress={onCancel} style={styles.btn}><Text style={styles.label}>Cancel</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={onConfirm} style={[styles.btn, styles.primary]}><Text style={styles.label}>{confirm}</Text></Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,.45)', alignItems: 'center', justifyContent: 'center' },
  box: { minWidth: 260, padding: 20, borderRadius: 14, backgroundColor: 'rgba(22,16,12,.97)', borderWidth: 1, borderColor: 'rgba(255,200,140,.18)', gap: 16 },
  title: { color: '#f3e7d3', fontSize: 16, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  btn: { minHeight: 44, minWidth: 100, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,200,140,.18)' },
  primary: { backgroundColor: 'rgba(255,58,38,.18)' },
  label: { color: '#f3e7d3', fontSize: 14 },
});
