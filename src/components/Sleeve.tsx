import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withTiming, Easing } from 'react-native-reanimated';

import { TrackState } from '@/sources/types';
import { Mood } from '@/theme/tokens';

/** Album art (or the demo gradient) with the record sliding out of the sleeve while playing. */
export function Sleeve({ track, mood, playing }: { track: TrackState; mood: Mood; playing: boolean }) {
  const reduced = useReducedMotion();
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(playing ? 14 : 0, { duration: reduced ? 0 : 900, easing: Easing.bezier(0.2, 0.8, 0.2, 1) }) }],
  }));
  const [c1, c2] = track.colors ?? ['#3a2c20', '#17110c'];
  return (
    <View style={styles.sleeve}>
      <Animated.View style={[styles.record, slide]}>
        <View style={[styles.label, { backgroundColor: mood.paper }]} />
      </Animated.View>
      <View style={[styles.art, { backgroundImage: `linear-gradient(140deg, ${c1}, ${c2})` }]}>
        {track.artworkUrl
          ? <Image source={{ uri: track.artworkUrl }} style={StyleSheet.absoluteFill} accessibilityIgnoresInvertColors />
          : <Text style={styles.initial}>{track.track.charAt(0)}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sleeve: { width: 136, height: 96 },
  record: { position: 'absolute', top: 6, left: 30, width: 84, height: 84, borderRadius: 42, backgroundColor: '#0b0b0c', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 14px rgba(0,0,0,.5)' },
  label: { width: 30, height: 30, borderRadius: 15 },
  art: { width: 96, height: 96, borderRadius: 6, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: '0 10px 24px rgba(0,0,0,.55), inset 0 0 0 1px rgba(255,255,255,.12)' },
  initial: { fontFamily: 'Fraunces_500Medium_Italic', fontSize: 44, color: 'rgba(255,255,255,.92)' },
});
