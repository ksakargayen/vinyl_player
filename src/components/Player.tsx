import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PixelRatio, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Easing, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { useDeck } from '@/hooks/use-deck';
import { useKeys } from '@/hooks/use-keys';
import { useSettings } from '@/hooks/use-settings';
import { ClickTone, useClicks, useSounds } from '@/hooks/use-sounds';
import { useSourceState } from '@/hooks/use-source';
import { DemoSource } from '@/sources/DemoSource';
import { clientId, useSpotifyAuth } from '@/sources/spotify/auth';
import { SpotifySource } from '@/sources/spotify/SpotifySource';
import { TrackState } from '@/sources/types';
import { H, W } from '@/theme/geometry';
import { RecordDesign, recordDesigns } from '@/theme/tokens';

import { ConfirmDialog } from './ConfirmDialog';
import { prepareBundle } from './deck/content';
import { Deck } from './deck/Deck';
import { Faces, useFaces } from './deck/faces';
import { Hint } from './Hint';
import { Room } from './Room';
import { Sleeve } from './Sleeve';
import { Toast } from './Toast';

const AR = W / H;

/** Deck + sleeve placement (DESIGN.md → Layout). The whole tilted sleeve stays on-screen. */
function layout(w: number, h: number) {
  const m = Math.max(14, Math.min(w, h) * 0.03), K = 1.1; // K: rotated sleeve's bounding box / its size
  let deck, sleeve;
  if (w >= h * 1.05) {
    const g = m * 0.6, dh = Math.min(h - 2 * m, (w - 2 * m - g) / (AR + 0.86 * K)), dw = dh * AR, s = dh * 0.86;
    const left = (w - (dw + g + s * K)) / 2;
    deck = { left, top: (h - dh) / 2, width: dw };
    sleeve = { left: left + dw + g + (s * (K - 1)) / 2, top: (h - s) / 2 + dh * 0.04, size: s, rotateDeg: -4 };
  } else {
    const s = Math.min(w * 0.6, h * 0.3, (w - 2 * m) / K), avail = h - s * K - 3 * m;
    let dw = w - 2 * m, dh = dw / AR;
    if (dh > avail) {
      dh = avail;
      dw = dh * AR;
    }
    deck = { left: (w - dw) / 2, top: m + (avail - dh) / 2, width: dw };
    const inset = (s * (K - 1)) / 2;
    sleeve = { left: w - m - s * K + inset, top: h - m - s * K + inset, size: s, rotateDeg: -6 };
  }
  // During a change the sleeve slides past the right edge, 12% of its size beyond it.
  return { deck, sleeve: { ...sleeve, outX: Math.ceil(((w - sleeve.left) / sleeve.size) * 100 + 12) / 100 * sleeve.size } };
}

export default function Player() {
  const faces = useFaces();
  return faces ? <Main faces={faces} /> : <View style={styles.fill} />;
}

function Main({ faces }: { faces: Faces }) {
  const [demo] = useState(() => new DemoSource());
  const [spotify] = useState(() => new SpotifySource());
  const [settings, update] = useSettings();
  const source = settings.source === 'spotify' ? spotify : demo;
  const track = useSourceState(source);
  const auth = useSpotifyAuth();
  useEffect(() => {
    if (auth.signedIn !== null) spotify.poll();
  }, [auth.signedIn, spotify]);

  const { width, height } = useWindowDimensions();
  const place = layout(width, height);
  const scale = place.deck.width / W;
  const k = Math.round(scale * PixelRatio.get() * 100) / 100;
  const reduced = useReducedMotion();

  const prepare = useCallback(
    (s: TrackState) => prepareBundle(s, settings.design, faces, k, 1 / scale),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [faces, settings.design, k],
  );
  const deck = useDeck(track, prepare);

  // Toasts and the hint.
  const [toast, setToast] = useState({ message: '', visible: false });
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const say = useCallback((message: string) => {
    setToast({ message, visible: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, visible: false })), 3800);
  }, []);
  const [used, setUsed] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setUsed(true), 9000);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    if (settings.source !== 'spotify') return;
    let last = '';
    return spotify.subscribe((s) => {
      if (s.message && s.message !== last && s.message !== 'Loading…') say(s.message);
      last = s.message ?? '';
    });
  }, [settings.source, spotify, say]);

  // Sound and haptics.
  const drops = useRef(0);
  const [dropKey, setDropKey] = useState(0);
  useEffect(() => {
    if (deck.phase !== 'playing') return;
    drops.current += 1;
    setDropKey(drops.current);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  }, [deck.phase]);
  useSounds({ crackle: settings.crackle, playing: deck.phase === 'playing', dropKey });
  const clicks = useClicks();
  const click = (tone: ClickTone) => {
    clicks(tone);
    Haptics.selectionAsync().catch(() => {});
  };

  const on = deck.phase === 'playing' || deck.phase === 'dropping';
  useEffect(() => {
    if (!on) return;
    activateKeepAwakeAsync('playing').catch(() => {});
    return () => void deactivateKeepAwake('playing');
  }, [on]);

  // Knob and slider positions live on the UI thread.
  const knobDeg = useSharedValue(settings.source === 'demo' ? -135 : 135);
  useEffect(() => {
    knobDeg.set(withTiming(settings.source === 'demo' ? -135 : 135, { duration: reduced ? 0 : 450, easing: Easing.bezier(0.3, 1.4, 0.5, 1) }));
  }, [settings.source, reduced, knobDeg]);
  const detent = recordDesigns.find((d) => d.id === settings.design)!.detentY;
  const thumbY = useSharedValue(detent);
  useEffect(() => {
    thumbY.set(withTiming(detent, { duration: reduced ? 0 : 350, easing: Easing.bezier(0.3, 1.3, 0.5, 1) }));
  }, [detent, reduced, thumbY]);
  const press = { ss: useSharedValue(0), prev: useSharedValue(0), next: useSharedValue(0), crk: useSharedValue(0) };

  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const signIn = () => (clientId ? auth.signIn() : say('Spotify Client ID missing in .env'));
  const needsSignIn = settings.source === 'spotify' && !!track.signedOut;

  const toggle = () => {
    if (needsSignIn) return signIn();
    if (track.isPlaying) source.pause();
    else source.play();
  };
  const handlers = useMemo(() => ({
    touch: () => setUsed(true),
    toggle: () => {
      click(1400);
      toggle();
    },
    previous: () => {
      click(1800);
      if (!needsSignIn) source.previous();
    },
    next: () => {
      click(1800);
      if (!needsSignIn) source.next();
    },
    knob: () => {
      click(900);
      const next = settings.source === 'demo' ? 'spotify' : 'demo';
      update({ source: next });
      if (next === 'spotify') {
        demo.pause();
        if (spotify.state.signedOut) signIn();
      }
    },
    knobLong: () => {
      if (settings.source === 'spotify' && auth.signedIn) setConfirmSignOut(true);
    },
    crackle: () => {
      click(1800);
      update({ crackle: !settings.crackle });
    },
    design: (d: RecordDesign) => {
      if (d !== settings.design) click(600);
      update({ design: d });
      // The thumb springs back to the detent even if the design did not change.
      thumbY.set(withTiming(recordDesigns.find((x) => x.id === d)!.detentY, { duration: reduced ? 0 : 350, easing: Easing.bezier(0.3, 1.3, 0.5, 1) }));
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [settings, source, track, auth.signedIn, needsSignIn, reduced]);
  useKeys(handlers.toggle);

  return (
    <View style={styles.fill}>
      <Room deck={place.deck} />
      <Sleeve {...place.sleeve} out={deck.sleeveOut} art={deck.shown?.art ?? null} faces={faces} />
      <Deck {...place.deck} faces={faces} shown={deck.shown} angle={deck.angle} armDeg={deck.armDeg} lift={deck.lift}
        knobDeg={knobDeg} thumbY={thumbY} press={press} source={settings.source} design={settings.design}
        crackle={settings.crackle} handlers={handlers} />
      <Hint visible={!used} />
      <Toast {...toast} />
      {confirmSignOut && (
        <ConfirmDialog title="Sign out of Spotify?" confirm="Sign out" onCancel={() => setConfirmSignOut(false)}
          onConfirm={() => {
            setConfirmSignOut(false);
            auth.signOut();
          }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#120a05', overflow: 'hidden' },
});
