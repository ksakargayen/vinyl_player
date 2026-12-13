import { BlurMask, Circle, ColorMatrix, FractalNoise, Image, LinearGradient, Path, RadialGradient, Rect, SkImage, vec } from '@shopify/react-native-skia';

import { TrackState } from '@/sources/types';
import { cssPct } from '@/theme/geometry';

import { Faces, font } from './faces';
import { SpacedText } from './SpacedText';

/** What the sleeve shows. Everything is drawn in a 600 x 600 box. */
export type Art =
  | { kind: 'demo'; track: string; artist: string; colors: [string, string]; motif: NonNullable<TrackState['motif']>; seed: number }
  | { kind: 'image'; image: SkImage }
  | { kind: 'placeholder'; subtitle: string };

// Paper grain at 35% (prototype): the opacity is in the alpha row; paint opacity would be overwritten.
const paper = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0.95, 0, 0, 0, 0, 0.85, 0.35, 0, 0, 0, -0.55 * 0.35];
const cream = '#fff8ee';

function Motif({ motif, colors: [c0, c1] }: { motif: string; colors: [string, string] }) {
  const line = { color: '#fff', opacity: 0.35, style: 'stroke' as const, strokeWidth: 2 };
  const n = (k: number) => Array.from({ length: k }, (_, i) => i);
  switch (motif) {
    case 'sun':
      return (
        <>
          <Circle cx={300} cy={330} r={150} color="#ffb27a" opacity={0.55} />
          {n(9).map((i) => <Rect key={i} x={120} y={360 + i * 22} width={360} height={8 + i * 1.2} color={c1} />)}
        </>
      );
    case 'waves':
      return <>{n(12).map((i) => <Path key={i} path={`M0 ${260 + i * 26} q75 -22 150 0 t150 0 t150 0 t150 0`} {...line} />)}</>;
    case 'stripes':
      return <>{n(7).map((i) => <Rect key={i} x={0} y={250 + i * 44} width={600} height={20} color="#fff" opacity={0.08 + i * 0.03} />)}</>;
    case 'moon':
      return (
        <>
          <Circle cx={330} cy={320} r={120} color="#f5e9d6" opacity={0.8} />
          <Circle cx={380} cy={290} r={110} color={c0} />
        </>
      );
    default:
      return <>{n(9).map((i) => <Circle key={i} cx={300} cy={330} r={(i + 1) * 26} {...line} />)}</>;
  }
}

/** `px` = device pixels per art unit (600 units across), to keep the paper grain from aliasing. */
export function SleeveArt({ art, faces, px = 1 }: { art: Art; faces: Faces; px?: number }) {
  if (art.kind === 'image') return <Image image={art.image} x={0} y={0} width={600} height={600} fit="cover" />;
  if (art.kind === 'placeholder') {
    return (
      <>
        <Rect x={0} y={0} width={600} height={600} color="#121212" />
        <Circle cx={300} cy={330} r={120} color="#2b2b2b" style="stroke" strokeWidth={4} />
        <SpacedText font={font(faces.serif, 56)} text="Spotify" x={44} y={110} color="#e8e8e8" />
        <SpacedText font={font(faces.sans, 18)} text={art.subtitle} x={46} y={152} spacing={4} color="#9a9a9a" />
      </>
    );
  }
  return (
    <>
      <Rect x={0} y={0} width={600} height={600}>
        <LinearGradient start={vec(0, 0)} end={vec(600, 600)} colors={art.colors} />
      </Rect>
      <Motif motif={art.motif} colors={art.colors} />
      <SpacedText font={font(faces.serif, art.track.length > 14 ? 46 : 58)} text={art.track} x={44} y={110} color={cream} />
      <SpacedText font={font(faces.sans, 19)} text={art.artist.toUpperCase()} x={46} y={152} spacing={5} color={cream} opacity={0.78} />
      <SpacedText font={font(faces.sans, 15)} text="33⅓ · LONG PLAYING" x={46} y={560} spacing={4} color={cream} opacity={0.6} />
      <Rect x={0} y={0} width={600} height={600}>
        <FractalNoise freqX={Math.min(0.9, px)} freqY={Math.min(0.9, px)} octaves={2} seed={art.seed} />
        <ColorMatrix matrix={paper} />
      </Rect>
      <Rect x={0} y={0} width={14} height={600} color="#000" opacity={0.18} />
    </>
  );
}

/** Cardboard edge, ring wear and a soft diagonal sheen over any art (prototype .sleeve::after). */
export function SleeveOverlay() {
  const a = (120 * Math.PI) / 180, ux = Math.sin(a), uy = -Math.cos(a);
  const half = (600 * Math.abs(ux) + 600 * Math.abs(uy)) / 2;
  const wear = (p: number) => cssPct(p, 300);
  return (
    <>
      <Circle cx={300} cy={300} r={wear(47.5)}>
        <RadialGradient c={vec(300, 300)} r={wear(47.5)} positions={[0, 44 / 47.5, 45.5 / 47.5, 1]}
          colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0)', 'rgba(255,255,255,.05)', 'rgba(255,255,255,0)']} />
      </Circle>
      <Rect x={0} y={0} width={600} height={600}>
        <LinearGradient start={vec(300 - ux * half, 300 - uy * half)} end={vec(300 + ux * half, 300 + uy * half)}
          colors={['rgba(255,255,255,.08)', 'rgba(255,255,255,0)']} positions={[0, 0.4]} />
      </Rect>
      <Rect x={0} y={0} width={600} height={600} color="rgba(0,0,0,.35)" style="stroke" strokeWidth={20}><BlurMask blur={10} style="normal" /></Rect>
      <Rect x={0.5} y={0.5} width={599} height={599} color="rgba(255,255,255,.08)" style="stroke" strokeWidth={1} />
    </>
  );
}
