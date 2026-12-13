import { Blur, BlurMask, Circle, Group, LinearGradient, Paint, Path, RadialGradient, RoundedRect, Skia, vec } from '@shopify/react-native-skia';
import { SharedValue, useDerivedValue } from 'react-native-reanimated';

import { deck, geometry, RecordDesign, recordDesigns } from '@/theme/tokens';

import { Faces, font } from './faces';
import { SpacedText } from './SpacedText';

const { prevNext, slider, crackle: crk } = geometry;
export const KNOB = { cx: 94, cy: 109, r: 30 };
const PREV = 'M6 6h2v12H6zM20 6v12L9.5 12z';
const NEXT = 'M16 6h2v12h-2zM4 6l10.5 6L4 18z';
const knurl = (() => {
  const p = Skia.PathBuilder.Make();
  for (let k = 0; k < 30; k++) {
    const a0 = (k * 12 * Math.PI) / 180, a1 = a0 + (6 * Math.PI) / 180;
    p.moveTo(0, 0).lineTo(KNOB.r * Math.cos(a0), KNOB.r * Math.sin(a0)).lineTo(KNOB.r * Math.cos(a1), KNOB.r * Math.sin(a1)).close();
  }
  return p.build();
})();

export interface Presses {
  ss: SharedValue<number>;
  prev: SharedValue<number>;
  next: SharedValue<number>;
  crk: SharedValue<number>;
}

interface Props {
  faces: Faces;
  knobDeg: SharedValue<number>;
  thumbY: SharedValue<number>;
  press: Presses;
  source: 'demo' | 'spotify';
  design: RecordDesign;
  crackle: boolean;
}

/** A raised button that sinks `depth` units while pressed; the hard lip below shows how high it stands. */
function Raised({ x, y, w, h, r, depth, press, children }:
  { x: number; y: number; w: number; h: number; r: number; depth: number; press: SharedValue<number>; children?: React.ReactNode }) {
  const sink = useDerivedValue(() => [{ translateY: press.value * depth }]);
  return (
    <>
      <RoundedRect x={x} y={y + 6} width={w} height={h} r={r} color="rgba(0,0,0,.6)"><BlurMask blur={5} style="normal" /></RoundedRect>
      <RoundedRect x={x} y={y + depth + 1} width={w} height={h} r={r} color="#030303" />
      <Group transform={sink}>
        <RoundedRect x={x} y={y} width={w} height={h} r={r}>
          <LinearGradient start={vec(0, y)} end={vec(0, y + h)} colors={[deck.buttonTop, deck.buttonBottom]} />
        </RoundedRect>
        <RoundedRect x={x + r / 2} y={y} width={w - r} height={1} r={0.5} color="#fff" opacity={0.13} />
        {children}
      </Group>
    </>
  );
}

function Engraved({ faces, text, x, y, on, anchor = 'middle' }: { faces: Faces; text: string; x: number; y: number; on: boolean; anchor?: 'middle' | 'end' }) {
  const f = font(faces.bold, 9.5);
  return (
    <>
      {on && (
        <Group layer={<Paint opacity={0.35}><Blur blur={3} /></Paint>}>
          <SpacedText font={f} text={text} x={x} y={y} anchor={anchor} spacing={1.14} color="#fff" />
        </Group>
      )}
      <SpacedText font={f} text={text} x={x} y={y} anchor={anchor} spacing={1.14} color={on ? deck.engravingActive : '#666'} />
    </>
  );
}

/** The controls' visible parts. Touch targets are separate React Native views (DeckHits). */
export function DeckControls({ faces, knobDeg, thumbY, press, source, design, crackle }: Props) {
  const knob = useDerivedValue(() => [{ translateX: KNOB.cx }, { translateY: KNOB.cy }, { rotate: (knobDeg.value * Math.PI) / 180 }]);
  const thumb = useDerivedValue(() => [{ translateY: thumbY.value - 15 }]);
  const crkSink = useDerivedValue(() => [{ translateY: press.crk.value * 2.5 }]);
  const icon = (x: number) => [{ translateX: x + 22 }, { translateY: prevNext.prev.y + 7.5 }, { scale: 20 / 24 }];
  return (
    <>
      <Circle cx={KNOB.cx} cy={KNOB.cy + 4} r={KNOB.r} color="rgba(0,0,0,.7)"><BlurMask blur={4} style="normal" /></Circle>
      <Group transform={knob}>
        <Circle cx={0} cy={0} r={KNOB.r} color="#1b1b1c" />
        <Path path={knurl} color="#2e2e30" />
        <Circle cx={0} cy={0} r={KNOB.r - 0.5} color="#fff" opacity={0.08} style="stroke" strokeWidth={1} />
        <Circle cx={0} cy={0} r={20.4}>
          <RadialGradient c={vec(-5.7, -8.2)} r={27} colors={['#3c3c3e', '#121213']} />
        </Circle>
        <RoundedRect x={-1.8} y={-25.2} width={3.6} height={18} r={2} color="#e8e8e8" />
      </Group>
      <Engraved faces={faces} text="DEMO" x={54} y={163} on={source === 'demo'} />
      <Engraved faces={faces} text="SPOTIFY" x={113} y={163} on={source === 'spotify'} />

      <Raised x={32} y={659.7} w={104} h={69.9} r={4} depth={3} press={press.ss}>
        <SpacedText font={font(faces.bold, 10.5)} text="START/STOP" x={84} y={698.5} anchor="middle" spacing={0.84} color="#d8d8d8" />
      </Raised>
      <Raised x={prevNext.prev.x} y={prevNext.prev.y} w={prevNext.w} h={prevNext.h} r={4} depth={2.5} press={press.prev}>
        <Group transform={icon(prevNext.prev.x)}><Path path={PREV} color="#d8d8d8" /></Group>
      </Raised>
      <Raised x={prevNext.next.x} y={prevNext.next.y} w={prevNext.w} h={prevNext.h} r={4} depth={2.5} press={press.next}>
        <Group transform={icon(prevNext.next.x)}><Path path={NEXT} color="#d8d8d8" /></Group>
      </Raised>

      <Circle cx={crk.cx} cy={crk.cy + 5} r={crk.d / 2} color="rgba(0,0,0,.6)"><BlurMask blur={4} style="normal" /></Circle>
      <Circle cx={crk.cx} cy={crk.cy + 3} r={crk.d / 2} color="#030303" />
      <Group transform={crkSink}>
        <Circle cx={crk.cx} cy={crk.cy} r={crk.d / 2}>
          <RadialGradient c={vec(crk.cx - 6, crk.cy - 8)} r={38} colors={['#3a3a3c', '#111112']} />
        </Circle>
        <Circle cx={crk.cx} cy={crk.cy + 0.5} r={crk.d / 2 - 0.5} color="#fff" opacity={0.07} style="stroke" strokeWidth={1} />
      </Group>
      {crackle && <Circle cx={crk.led.cx + 0.5} cy={crk.led.cy} r={6} color={deck.ledOn}><BlurMask blur={4} style="normal" /></Circle>}
      <Circle cx={crk.led.cx + 0.5} cy={crk.led.cy} r={4.5} color={crackle ? deck.ledOn : deck.ledOff} />

      {recordDesigns.map((d) => (
        <Engraved key={d.id} faces={faces} text={d.label} x={896.9} y={d.detentY + 3.4} on={d.id === design} anchor="end" />
      ))}
      <Group transform={thumb}>
        <RoundedRect x={917} y={5} width={slider.thumbW} height={slider.thumbH} r={4} color="rgba(0,0,0,.75)"><BlurMask blur={3.5} style="normal" /></RoundedRect>
        <RoundedRect x={917} y={0} width={slider.thumbW} height={slider.thumbH} r={4}>
          <LinearGradient start={vec(0, 0)} end={vec(0, slider.thumbH)} colors={['#3e3e40', '#1a1a1b', '#2a2a2c', '#141415']} positions={[0, 0.48, 0.52, 1]} />
        </RoundedRect>
        <RoundedRect x={919} y={0} width={slider.thumbW - 4} height={1} r={0.5} color="#fff" opacity={0.16} />
        <RoundedRect x={917 + 6.72} y={14.1} width={42.56} height={1.8} r={1} color="#e0e0e0" />
      </Group>
    </>
  );
}
