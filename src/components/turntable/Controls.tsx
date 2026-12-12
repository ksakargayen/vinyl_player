import { Circle, Line, RoundedRect } from '@shopify/react-native-skia';
import { SharedValue, useDerivedValue } from 'react-native-reanimated';

import { Chrome } from './Chrome';
import { SpacedText } from './SpacedText';
import { useFraunces } from './fraunces';

interface Props {
  rpm: 33 | 45;
  spinTarget: SharedValue<number>;
}

/** Engraved deck hardware: knobs, pitch slider, LED, arm rest, model name. Purely decorative. */
export function Controls({ rpm, spinTarget }: Props) {
  const small = useFraunces(6.5);
  const model = useFraunces(14);
  const led = useDerivedValue(() => (spinTarget.value > 0 ? '#ff7a2e' : '#3a1a10'));
  return (
    <>
      <RoundedRect x={605} y={192} width={8} height={34} r={3} color="#1b1916" />
      <RoundedRect x={601} y={188} width={16} height={9} r={3} color="#bdb6ac" />
      <RoundedRect x={597} y={262} width={8} height={140} r={4} color="#000" opacity={0.55} />
      <RoundedRect x={590} y={322} width={22} height={12} r={3} color="#bdb6ac" />
      <SpacedText font={small} text="PITCH" x={601} y={418} anchor="middle" spacing={1.5} opacity={0.45} />
      <Chrome cx={545} cy={380} r={5.5} />
      <Chrome cx={60} cy={466} r={16} />
      <Circle cx={60} cy={466} r={10} color="#000" opacity={0.25} style="stroke" strokeWidth={1} />
      <SpacedText font={small} text="START · STOP" x={60} y={497} anchor="middle" spacing={1.5} opacity={0.5} />
      <Chrome cx={112} cy={466} r={11} />
      <Line p1={{ x: 112, y: 466 }} p2={{ x: rpm === 33 ? 105 : 119, y: 459 }} color="#2a2622" strokeWidth={2} strokeCap="round" />
      <SpacedText font={small} text="33 · 45" x={112} y={497} anchor="middle" spacing={1.5} opacity={0.5} />
      <Circle cx={146} cy={466} r={3.5} color={led} />
      <SpacedText font={model} text="Model 33" x={604} y={492} anchor="end" opacity={0.38} />
    </>
  );
}
