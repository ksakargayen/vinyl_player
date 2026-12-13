import { StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** One small line top-left; fades after the first touch or 9 s. */
export function Hint({ visible }: { visible: boolean }) {
  const insets = useSafeAreaInsets();
  const fade = useAnimatedStyle(() => ({ opacity: withTiming(visible ? 1 : 0, { duration: 1000 }) }));
  return (
    <Animated.View pointerEvents="none" style={[styles.hint, { left: Math.max(18, insets.left), top: Math.max(14, insets.top) }, fade]}>
      <Text style={styles.text}>Start/Stop to play · knob picks the source · slider picks the record</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  hint: { position: 'absolute', right: 18 },
  text: { fontSize: 12, letterSpacing: 0.72, color: 'rgba(240,225,205,.7)' },
});
