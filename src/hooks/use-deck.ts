import { useEffect, useRef, useState } from 'react';
import { useFrameCallback, useSharedValue } from 'react-native-reanimated';

import { Bundle, trackKey } from '@/components/deck/content';
import { TrackState } from '@/sources/types';
import { armAngle, REST_DEG } from '@/theme/geometry';
import { motion } from '@/theme/tokens';

export type DeckPhase = 'rest' | 'dropping' | 'playing' | 'lifting';

const PREPARE_TIMEOUT = 1500;

/**
 * Drives the platter, tonearm and sleeve from a source's state (DESIGN.md → Motion).
 * `shown` is what the label, record and sleeve display; it changes in one step while the arm is
 * lifted, once `prepare` has loaded the art, extracted its colours and baked the record.
 */
export function useDeck(state: TrackState, prepare: (s: TrackState) => Promise<Bundle>) {
  const [phase, setPhase] = useState<DeckPhase>('rest');
  const [shown, setShown] = useState<Bundle | null>(null);
  const [sleeveOut, setSleeveOut] = useState(false);

  // Shared with the UI thread.
  const progressMs = useSharedValue(state.progressMs);
  const updatedAt = useSharedValue(state.updatedAt);
  const durationMs = useSharedValue(state.durationMs);
  const playing = useSharedValue(state.isPlaying);
  const spinTarget = useSharedValue(0); // deg/s
  const spin = useSharedValue(0); // deg/s, eased
  const angle = useSharedValue(0); // platter, deg
  const armDeg = useSharedValue(REST_DEG);
  const lift = useSharedValue(0); // 0..1, drives the arm shadow
  const cmd = useSharedValue({ id: 0, to: REST_DEG, ms: 1, follow: false });
  const seen = useSharedValue(0);
  const mode = useSharedValue<0 | 1 | 2>(0); // rest | moving | following progress
  const from = useSharedValue(REST_DEG);
  const t0 = useSharedValue(0);

  // UI thread: the spin never comes from React state, so it stays smooth. It keeps turning with
  // Reduce Motion on; the spin is the point of the app.
  useFrameCallback(({ timeSincePreviousFrame }) => {
    const dt = Math.min(0.05, (timeSincePreviousFrame ?? 0) / 1000);
    const now = Date.now();
    const target = spinTarget.get();
    let s = spin.get();
    if (s !== target) {
      s += (target - s) * Math.min(1, dt * (target > s ? 1.6 : 1.9));
      if (target === 0 ? s < 0.02 * motion.degPerSec : Math.abs(target - s) < 0.01 * motion.degPerSec) s = target;
      spin.set(s);
    }
    if (s > 0) angle.set((angle.get() + s * dt) % 360);

    if (cmd.get().id !== seen.get()) {
      seen.set(cmd.get().id);
      from.set(armDeg.get());
      t0.set(now);
      mode.set(1);
    }
    if (mode.get() === 0) return;
    const live = armAngle(Math.min(1, (progressMs.get() + (playing.get() ? now - updatedAt.get() : 0)) / durationMs.get()));
    if (mode.get() === 1) {
      const c = cmd.get();
      const k = Math.min(1, (now - t0.get()) / c.ms);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const to = c.follow ? live : c.to;
      armDeg.set(from.get() + (to - from.get()) * e);
      lift.set(Math.sin(Math.PI * k));
      if (k >= 1) {
        mode.set(c.follow ? 2 : 0);
        lift.set(0);
      }
    } else {
      armDeg.set(live);
    }
  });

  const idRef = useRef(0);
  const seq = useRef(0);
  const stateRef = useRef(state);
  const prepareRef = useRef(prepare);
  const shownRef = useRef<Bundle | null>(null);
  useEffect(() => {
    stateRef.current = state;
    prepareRef.current = prepare;
  }, [state, prepare]);
  const shownKey = useRef<string | null>(null);
  const phaseRef = useRef<DeckPhase>('rest');

  const enter = (p: DeckPhase) => {
    phaseRef.current = p;
    setPhase(p);
  };
  const move = (to: number, ms: number, follow: boolean) => cmd.set({ id: ++idRef.current, to, ms, follow });
  const motor = (on: boolean) => spinTarget.set(on ? motion.degPerSec : 0);
  const show = (b: Bundle) => {
    shownRef.current = b;
    setShown(b);
    setSleeveOut(false);
  };

  // Keep the UI thread's copy of the progress current.
  useEffect(() => {
    progressMs.set(state.progressMs);
    updatedAt.set(state.updatedAt);
    durationMs.set(Math.max(1, state.durationMs));
    playing.set(state.isPlaying);
  }, [state, progressMs, updatedAt, durationMs, playing]);

  const key = trackKey(state);
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const after = (ms: number, f: () => void) => timers.push(setTimeout(f, ms));
    const cue = () => {
      enter('dropping');
      motor(true);
      move(0, motion.armPlayMs, true);
      after(motion.armPlayMs, () => phaseRef.current === 'dropping' && enter('playing'));
    };
    // The track-change sequence outlives this effect (play/pause may flip meanwhile); `seq` guards it.
    const later = (ms: number, f: () => void) => setTimeout(f, ms);

    if (key !== shownKey.current) {
      // Track or source change: arm back to rest and sleeve out, meanwhile prepare the new track;
      // label, record and sleeve switch together once both are done.
      const id = ++seq.current;
      const first = shownKey.current === null;
      shownKey.current = key;
      enter('lifting');
      if (!state.isPlaying) motor(false);
      if (!first) {
        setSleeveOut(true);
        move(REST_DEG, motion.armTrackChangeMs, false);
      }
      let released = false, bundle: Bundle | null = null;
      prepareRef.current(stateRef.current).then((b) => {
        if (id !== seq.current) return;
        bundle = b;
        if (released) show(b);
      }).catch((e) => console.warn('Could not prepare track', e));
      const lifted = new Promise((r) => later(first ? 0 : motion.armTrackChangeMs, () => r(null)));
      const ready = new Promise((r) => {
        const tick = () => (bundle ? r(null) : later(50, tick));
        later(PREPARE_TIMEOUT, () => r(null));
        tick();
      });
      Promise.all([lifted, ready]).then(() => {
        if (id !== seq.current) return;
        released = true;
        if (bundle) show(bundle);
        if (stateRef.current.isPlaying) cue();
        else {
          motor(false);
          enter('rest');
        }
      });
    } else if (state.isPlaying) {
      if (phaseRef.current === 'rest') cue();
    } else if (phaseRef.current === 'dropping' || phaseRef.current === 'playing') {
      enter('lifting');
      motor(false);
      move(REST_DEG, motion.armStopMs, false);
      after(motion.armStopMs, () => enter('rest'));
    }
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, state.isPlaying]);

  // Record design or size changed: re-bake the current track in place.
  useEffect(() => {
    const cur = shownRef.current;
    if (!cur) return;
    let live = true;
    prepare(cur.state).then((b) => live && b.key === shownRef.current?.key && show(b)).catch(() => {});
    return () => void (live = false);
  }, [prepare]);

  return { phase, shown, sleeveOut, angle, armDeg, lift, spinTarget };
}
