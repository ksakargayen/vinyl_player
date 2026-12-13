import { Blur, Canvas, Circle, Group, Image, Paint, RadialGradient, vec } from '@shopify/react-native-skia';
import { PixelRatio, StyleSheet, View } from 'react-native';
import { SharedValue, useDerivedValue } from 'react-native-reanimated';

import { C, P, RECORD_R as R, W, H } from '@/theme/geometry';
import { RecordDesign } from '@/theme/tokens';

import { ARM_BOX, ArmShape, ArmSilhouette } from './ArmShape';
import { Bundle } from './content';
import { DeckBase } from './DeckBase';
import { DeckControls, Presses } from './DeckControls';
import { DeckHits, HitHandlers } from './DeckHits';
import { Faces } from './faces';
import { Fx } from './Fx';
import { Grooves, Sheen } from './Grooves';
import { useBaked } from './use-baked';

const deg = Math.PI / 180;
const RECORD_BOX = { x: 0, y: 0, width: 2 * R, height: 2 * R };
const SHADOW_PAD = 20;
const SHADOW_BOX = { x: ARM_BOX.x - SHADOW_PAD, y: ARM_BOX.y - SHADOW_PAD, width: ARM_BOX.width + 2 * SHADOW_PAD, height: ARM_BOX.height + 2 * SHADOW_PAD };
// Skia's web Canvas puts `style` straight on the DOM node, so it must be a plain object.
const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;

interface Props {
  left: number;
  top: number;
  width: number;
  faces: Faces;
  shown: Bundle | null;
  angle: SharedValue<number>;
  armDeg: SharedValue<number>;
  lift: SharedValue<number>;
  knobDeg: SharedValue<number>;
  thumbY: SharedValue<number>;
  press: Presses;
  source: 'demo' | 'spotify';
  design: RecordDesign;
  crackle: boolean;
  handlers: HitHandlers;
}

/** The turntable: static base canvas, animated canvas (record, arm), controls + light canvas, touch targets. */
export function Deck({ left, top, width, faces, shown, angle, armDeg, lift, knobDeg, thumbY, press, source, design, crackle, handlers }: Props) {
  const scale = width / W;
  const height = H * scale;
  const k = scale * PixelRatio.get();
  const pt = 1 / scale;

  const grooves = useBaked(() => <Grooves pt={pt} />, RECORD_BOX, k);
  const sheen = useBaked(() => <Sheen />, RECORD_BOX, k);
  const arm = useBaked(() => <ArmShape />, ARM_BOX, k);
  const armShadow = useBaked(() => <Group layer={<Paint><Blur blur={5} /></Paint>}><ArmSilhouette /></Group>, SHADOW_BOX, k);

  const spin = useDerivedValue(() => [{ rotate: angle.value * deg }]);
  const armT = useDerivedValue(() => [{ translateX: P.x }, { translateY: P.y }, { rotate: armDeg.value * deg }]);
  const shadowT = useDerivedValue(() => [
    { translateX: 7 + lift.value * 12 + P.x }, { translateY: 10.6 + lift.value * 16.7 + P.y }, { rotate: armDeg.value * deg },
  ]);
  const shadowO = useDerivedValue(() => 0.65 - lift.value * 0.25);
  const rec = { x: C.x - R, y: C.y - R, width: 2 * R, height: 2 * R };

  return (
    <View style={{ position: 'absolute', left, top, width, height }}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Canvas style={fill}>
          <Group transform={[{ scale }]}>
            <DeckBase faces={faces} px={k} />
          </Group>
        </Canvas>
      </View>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Canvas style={fill}>
          <Group transform={[{ scale }]}>
            {shown?.disc && (
              <Group origin={C} transform={spin}>
                <Image image={shown.disc} {...rec} />
              </Group>
            )}
            {grooves && <Image image={grooves} {...rec} />}
            {sheen && <Image image={sheen} {...rec} />}
            {armShadow && (
              <Group transform={shadowT} opacity={shadowO}>
                <Image image={armShadow} {...SHADOW_BOX} />
              </Group>
            )}
            {arm && (
              <Group transform={armT}>
                <Image image={arm} {...ARM_BOX} />
              </Group>
            )}
            <Circle cx={C.x + 1} cy={C.y + 2} r={7.5} color="#000" opacity={0.45} />
            <Circle cx={C.x} cy={C.y} r={6.5}>
              <RadialGradient c={vec(C.x - 2, C.y - 2.6)} r={10.4} colors={['#fff', '#9c968e', '#2a2724']} positions={[0, 0.5, 1]} />
            </Circle>
          </Group>
        </Canvas>
      </View>
      {/* Controls and window light on their own canvas, so it only redraws when a control moves. */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Canvas style={fill}>
          <Group transform={[{ scale }]}>
            <DeckControls faces={faces} knobDeg={knobDeg} thumbY={thumbY} press={press} source={source} design={design} crackle={crackle} />
            <Fx />
          </Group>
        </Canvas>
      </View>
      <DeckHits scale={scale} top={top} press={press} thumbY={thumbY} source={source} design={design} crackle={crackle} handlers={handlers} />
    </View>
  );
}
