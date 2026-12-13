import { useMemo } from 'react';
import { PanResponder, Pressable, View } from 'react-native';
import { SharedValue, withTiming } from 'react-native-reanimated';

import { C, RECORD_R as R } from '@/theme/geometry';
import { geometry, RecordDesign, recordDesigns } from '@/theme/tokens';

import { KNOB, Presses } from './DeckControls';

export interface HitHandlers {
  toggle: () => void;
  previous: () => void;
  next: () => void;
  knob: () => void;
  knobLong: () => void;
  crackle: () => void;
  design: (d: RecordDesign) => void;
  /** Called on every touch, so the hint can fade and audio can unlock. */
  touch: () => void;
}

interface Props {
  scale: number;
  /** Deck top in window coordinates (for slider drags). */
  top: number;
  press: Presses;
  thumbY: SharedValue<number>;
  source: 'demo' | 'spotify';
  design: RecordDesign;
  crackle: boolean;
  handlers: HitHandlers;
}

const MIN = 44; // pt
const { startStop: ss, prevNext: pn, crackle: crk, slider } = geometry;
const detents = recordDesigns.map((d) => d.detentY);

/** Invisible touch targets over the drawn controls, at least 44pt even when the deck is small. */
export function DeckHits({ scale, top, press, thumbY, source, design, crackle, handlers: h }: Props) {
  const rect = (x: number, y: number, w: number, hh: number, minW = MIN) => {
    const pw = Math.max(w * scale, minW), ph = Math.max(hh * scale, MIN);
    return { position: 'absolute' as const, left: (x + w / 2) * scale - pw / 2, top: (y + hh / 2) * scale - ph / 2, width: pw, height: ph };
  };
  const down = (sv: SharedValue<number>) => ({
    onPressIn: () => {
      h.touch();
      sv.set(withTiming(1, { duration: 80 }));
    },
    onPressOut: () => sv.set(withTiming(0, { duration: 80 })),
  });

  const pan = useMemo(() => {
    const toY = (pageY: number) => Math.max(detents[0], Math.min(detents[2], (pageY - top) / scale));
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        h.touch();
        thumbY.set(toY(e.nativeEvent.pageY));
      },
      onPanResponderMove: (e) => thumbY.set(toY(e.nativeEvent.pageY)),
      onPanResponderRelease: (e) => {
        const y = toY(e.nativeEvent.pageY);
        const best = detents.reduce((b, d, i) => (Math.abs(d - y) < Math.abs(detents[b] - y) ? i : b), 0);
        h.design(recordDesigns[best].id);
      },
    });
  }, [top, scale, thumbY, h]);

  const step = (dir: number) => {
    const i = recordDesigns.findIndex((d) => d.id === design);
    h.design(recordDesigns[Math.max(0, Math.min(2, i + dir))].id);
  };
  const designName = { classic: 'Classic', marble: 'Marble', splatter: 'Splatter' }[design];
  const keys = {
    onKeyDown: (e: { key: string; preventDefault: () => void }) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') step(1);
      else return;
      e.preventDefault();
    },
  };

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel="Record: tap to start or stop" onPressIn={h.touch} onPress={h.toggle}
        style={{ ...rect(C.x - R, C.y - R, 2 * R, 2 * R), borderRadius: 9999 }} />
      <Pressable accessibilityRole="button" onPress={h.knob} onLongPress={h.knobLong} onPressIn={h.touch} delayLongPress={600}
        accessibilityLabel={`Source: ${source === 'demo' ? 'Demo' : 'Spotify'}. Tap to switch to ${source === 'demo' ? 'Spotify' : 'Demo'}`}
        accessibilityHint={source === 'spotify' ? 'Long-press to sign out' : undefined}
        style={{ ...rect(KNOB.cx - 44, KNOB.cy - 44, 88, 88), borderRadius: 9999 }} />
      <Pressable accessibilityRole="button" accessibilityLabel="Start or stop" onPress={h.toggle} {...down(press.ss)}
        style={rect(ss.x, ss.y, ss.w, ss.h)} />
      <Pressable accessibilityRole="button" accessibilityLabel="Previous track" onPress={h.previous} {...down(press.prev)}
        style={rect(pn.well.x, pn.well.y, pn.well.w / 2, pn.well.h, (pn.well.w / 2) * scale)} />
      <Pressable accessibilityRole="button" accessibilityLabel="Next track" onPress={h.next} {...down(press.next)}
        style={rect(pn.well.x + pn.well.w / 2, pn.well.y, pn.well.w / 2, pn.well.h, (pn.well.w / 2) * scale)} />
      <Pressable accessibilityRole="switch" accessibilityLabel="Crackle" accessibilityState={{ checked: crackle }} onPress={h.crackle}
        {...down(press.crk)} style={{ ...rect(crk.cx - crk.d / 2, crk.cy - crk.d / 2, crk.d, crk.d), borderRadius: 9999 }} />
      {recordDesigns.map((d) => (
        <Pressable key={d.id} accessibilityRole="button" accessibilityLabel={`Record design: ${d.label.toLowerCase()}`}
          accessibilityState={{ selected: d.id === design }} onPressIn={h.touch} onPress={() => h.design(d.id)}
          style={rect(840, d.detentY - 14, 62, 28, 62 * scale)} />
      ))}
      <View {...pan.panHandlers} focusable accessible accessibilityRole="adjustable" accessibilityLabel="Record design"
        aria-valuetext={designName} aria-valuemin={0} aria-valuemax={2} aria-valuenow={recordDesigns.findIndex((d) => d.id === design)}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
        {...(keys as object)}
        style={rect(917, slider.y, slider.thumbW, slider.h)} />
    </>
  );
}
