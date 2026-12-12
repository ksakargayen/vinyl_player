import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDeck } from '@/hooks/use-deck';
import { useSettings } from '@/hooks/use-settings';
import { useSounds } from '@/hooks/use-sounds';
import { useSourceState } from '@/hooks/use-source';
import { DemoSource, demoTracks } from '@/sources/DemoSource';
import { useSpotifyAuth } from '@/sources/spotify/auth';
import { SpotifySource } from '@/sources/spotify/SpotifySource';
import { progressNow } from '@/sources/types';
import { H, W } from '@/theme/geometry';
import { moods } from '@/theme/tokens';
import { useMood } from '@/theme/use-mood';

import { PlayerPanel } from './PlayerPanel';
import { Grain, Room } from './Room';
import { Turntable } from './Turntable';

const PAD = 18;
const queue = demoTracks.map((t) => ({ track: t.track, artist: t.artist, seconds: t.s, colors: t.colors }));

export default function Player() {
  const [demo] = useState(() => new DemoSource());
  const [spotify] = useState(() => new SpotifySource());
  const [settings, update] = useSettings();
  const source = settings.source === 'spotify' ? spotify : demo;
  const track = useSourceState(source);
  const auth = useSpotifyAuth();
  useEffect(() => {
    if (auth.signedIn !== null) spotify.poll();
  }, [auth.signedIn, spotify]);
  useEffect(() => {
    if (settings.source === 'spotify') demo.pause();
  }, [settings.source, demo]);
  const mood = useMood(settings.mood);
  const deck = useDeck(track, settings.rpm);
  const [focus, setFocus] = useState(false);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Re-render a few times a second while playing so the seek bar moves. Kept in state because
  // Date.now() is impure and React Compiler would otherwise cache it.
  const [progressMs, setProgressMs] = useState(0);
  useEffect(() => {
    const update = () => setProgressMs(progressNow(track));
    update();
    if (!track.isPlaying) return;
    const id = setInterval(update, 250);
    return () => clearInterval(id);
  }, [track]);

  const landscape = width > height;
  const phoneLandscape = landscape && height < 500;
  const turntableOnly = focus || phoneLandscape;
  const row = landscape && width >= 900 && !turntableOnly;

  // Needle drop: haptic + thump once per landing.
  const drops = useRef(0);
  const [dropKey, setDropKey] = useState(0);
  useEffect(() => {
    if (deck.phase !== 'playing') return;
    drops.current += 1;
    setDropKey(drops.current);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  }, [deck.phase]);
  useSounds({ crackle: settings.crackle, playing: deck.phase === 'playing', dropKey });

  useEffect(() => {
    if (!turntableOnly) return;
    activateKeepAwakeAsync('focus').catch(() => {});
    return () => void deactivateKeepAwake('focus');
  }, [turntableOnly]);

  const innerW = width - insets.left - insets.right - 2 * PAD;
  // Turntable-only screens leave ~90pt under the deck for the title and artist.
  const availH = height - insets.top - insets.bottom;
  const maxByHeight = ((turntableOnly ? availH - 2 * PAD - 90 : 0.86 * availH) * W) / H;
  const deckW = Math.floor(row
    ? Math.min(((Math.min(innerW, 1240 - 2 * PAD) - 34) * 1.4) / 2.4, maxByHeight)
    : Math.min(innerW, maxByHeight));

  const toggle = () => (track.isPlaying ? source.pause() : source.play());
  const brass = moods[settings.mood].brass;
  const shown = deck.shown;

  const turntable = (
    <Turntable width={deckW} mood={mood} track={shown} rpm={settings.rpm} angle={deck.angle} armDeg={deck.armDeg}
      lift={deck.lift} spinTarget={deck.spinTarget} onToggle={toggle} />
  );
  const panel = (
    <View style={row ? { flex: 1 } : { width: Math.min(innerW, 560) }}>
      <PlayerPanel source={source} track={shown} progressMs={progressMs} phase={deck.phase} settings={settings} focus={focus}
        queue={source === demo ? { items: queue, current: demo.current, onSelect: demo.jump, heading: 'Demo tracks', note: 'Demo mode: six made-up tracks. Tap the record or press play — the arm cues, the platter spins up, and you hear needle drop and crackle (no music).' } : undefined}
        spotify={settings.source === 'spotify' ? { signedOut: !!track.signedOut, ready: auth.ready, error: auth.error, signIn: auth.signIn, signOut: auth.signOut } : undefined}
        onSettings={update} onFocus={setFocus} onToggle={toggle} />
    </View>
  );

  return (
    <View style={styles.fill}>
      <Room mood={mood} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + PAD, paddingBottom: insets.bottom + PAD, paddingHorizontal: PAD + Math.max(insets.left, insets.right) }]}>
        <View style={row ? styles.row : styles.col}>
          <View style={{ alignItems: 'center' }}>
            {turntable}
            {turntableOnly && (
              <View style={styles.caption} accessibilityLiveRegion="polite">
                <Text style={styles.captionTitle}>{shown.track}</Text>
                <Text style={[styles.captionArtist, { color: brass }]}>{shown.artist}</Text>
              </View>
            )}
          </View>
          {!turntableOnly && panel}
        </View>
      </ScrollView>
      {focus && (
        <Pressable accessibilityRole="button" onPress={() => setFocus(false)}
          style={[styles.exit, { top: Math.max(16, insets.top), right: Math.max(16, insets.right) }]}>
          <Text style={{ color: '#f3e7d3' }}>Exit focus</Text>
        </Pressable>
      )}
      <Grain />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#0f0905' },
  scroll: { flexGrow: 1, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 34, maxWidth: 1240, width: '100%', alignSelf: 'center' },
  col: { alignItems: 'center', gap: 22 },
  caption: { alignItems: 'center', marginTop: 22 },
  captionTitle: { fontFamily: 'Fraunces_500Medium_Italic', fontSize: 32, color: '#f3e7d3', textAlign: 'center' },
  captionArtist: { marginTop: 6, fontSize: 12, letterSpacing: 2.6, textTransform: 'uppercase' },
  exit: { position: 'absolute', minHeight: 44, paddingHorizontal: 18, borderRadius: 999, justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,200,140,.14)', backgroundColor: 'rgba(20,14,10,.6)' },
});
