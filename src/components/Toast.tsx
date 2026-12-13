import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Small pill at the top centre for messages; announced politely. */
export function Toast({ message, visible }: { message: string; visible: boolean }) {
  const insets = useSafeAreaInsets();
  const show = useAnimatedStyle(() => ({
    opacity: withTiming(visible ? 1 : 0, { duration: 350 }),
    transform: [{ translateY: withTiming(visible ? 0 : -10, { duration: 350 }) }],
  }));
  return (
    <View pointerEvents="none" style={[styles.wrap, { top: Math.max(16, insets.top) }]}>
      <Animated.View style={[styles.toast, show]}>
        <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.text}>{message}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  toast: { maxWidth: 520, paddingVertical: 11, paddingHorizontal: 18, borderRadius: 14, backgroundColor: 'rgba(22,16,12,.94)', borderWidth: 1, borderColor: 'rgba(255,200,140,.18)' },
  text: { color: '#f3e7d3', fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
