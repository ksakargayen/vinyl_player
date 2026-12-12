import { useEffect, useRef, useState } from 'react';
import { useFrameCallback, useReducedMotion, useSharedValue } from 'react-native-reanimated';

import { armAngle, REST_DEG } from '@/theme/geometry';
import { TrackState } from '@/sources/types';

export type DeckPhase = 'rest' | 'dropping' | 'playing' | 'lifting';

const trackKey = (s: TrackState) => `${s.track}|${s.artist}|${s.durationMs}`;
const degPerSec = (rpm: 33 | 45) => (rpm === 45 ? 270 : 200);

/**
 * Drives the platter and tonearm from a source's state (DESIGN.md "Motion").
 * `shown` is the track the label/panel display; it swaps while the arm is lifted.
 */
export function useDeck(state: TrackState, rpm: 33 | 45) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<DeckPhase>('rest');
  const [shown, setShown] = useState(state);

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

  useFrameCallback(({ timeSincePreviousFrame }) => {
    const dt = Math.min(0.05, (timeSincePreviousFrame ?? 0) / 1000);
    const now = Date.now();
    spin.set(spin.get() + (spinTarget.get() - spin.get()) * Math.min(1, dt * (spinTarget.get() > spin.get() ? 1.6 : 1.1)));
    if (spinTarget.get() === 0 && spin.get() < 0.5) spin.set(0);
    if (!reduced) angle.set((angle.get() + spin.get() * dt) % 360);

    if (cmd.get().id !== seen.get()) {
      seen.set(cmd.get().id);
      from.set(armDeg.get());
      t0.set(now);
      mode.set(1);
    }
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
    } else if (mode.get() === 2) {
      armDeg.set(live);
    }
  });

  const idRef = useRef(0);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  const shownKey = useRef(trackKey(state));
  const phaseRef = useRef<DeckPhase>('rest');
  const spinning = useRef(false);

  const enter = (p: DeckPhase) => {
    phaseRef.current = p;
    setPhase(p);
  };
  const move = (to: number, ms: number, follow: boolean) => {
    cmd.set({ id: ++idRef.current, to, ms: reduced ? 1 : ms, follow });
  };
  const motor = (on: boolean) => {
    spinning.current = on;
    spinTarget.set(on ? degPerSec(rpm) : 0);
  };

  // Keep the UI thread's copy of the progress current.
  useEffect(() => {
    progressMs.set(state.progressMs);
    updatedAt.set(state.updatedAt);
    durationMs.set(state.durationMs);
    playing.set(state.isPlaying);
  }, [state, progressMs, updatedAt, durationMs, playing]);

  const key = trackKey(state);
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const after = (ms: number, f: () => void) => timers.push(setTimeout(f, reduced ? 16 : ms));
    const cue = () => {
      enter('dropping');
      motor(true);
      move(0, 1100, true);
      after(1100, () => enter('playing'));
    };

    if (key !== shownKey.current) {
      enter('lifting');
      if (!state.isPlaying) motor(false);
      move(REST_DEG, 800, false);
      after(800, () => {
        shownKey.current = key;
        setShown(stateRef.current);
        if (stateRef.current.isPlaying) cue();
        else enter('rest');
      });
    } else if (state.isPlaying) {
      if (phaseRef.current !== 'dropping' && phaseRef.current !== 'playing') cue();
    } else if (phaseRef.current === 'dropping' || phaseRef.current === 'playing') {
      enter('lifting');
      motor(false);
      move(REST_DEG, 900, false);
      after(900, () => enter('rest'));
    }
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, state.isPlaying]);

  // Same track, new metadata (progress, artwork): keep the label current.
  useEffect(() => {
    if (key === shownKey.current) setShown(state);
  }, [state, key]);

  useEffect(() => {
    if (spinning.current) spinTarget.set(degPerSec(rpm));
  }, [rpm, spinTarget]);

  return { phase, shown, angle, armDeg, lift, spinTarget };
}
