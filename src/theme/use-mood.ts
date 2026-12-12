import { useEffect } from 'react';
import { interpolate, interpolateColor, useDerivedValue, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { Mood, MoodName, moods } from './tokens';

/** A Mood whose colors cross-fade (~0.8 s) when `mood` changes. Read `.value` in worklets / Skia props. */
export function useMood(mood: MoodName) {
  const reduced = useReducedMotion();
  const from = useSharedValue<MoodName>(mood);
  const to = useSharedValue<MoodName>(mood);
  const t = useSharedValue(1);

  useEffect(() => {
    from.value = to.value;
    to.value = mood;
    t.value = 0;
    t.value = withTiming(1, { duration: reduced ? 0 : 800 });
  }, [mood, reduced, from, to, t]);

  return useDerivedValue<Mood>(() => {
    const a = moods[from.value], b = moods[to.value];
    const out: Record<string, string | number> = {};
    for (const k of Object.keys(a) as (keyof Mood)[]) {
      const x = a[k], y = b[k];
      out[k] = typeof x === 'number' && typeof y === 'number'
        ? interpolate(t.value, [0, 1], [x, y])
        : typeof x === 'string' && k !== 'name' ? interpolateColor(t.value, [0, 1], [x, y as string]) : y;
    }
    return out as unknown as Mood;
  });
}
