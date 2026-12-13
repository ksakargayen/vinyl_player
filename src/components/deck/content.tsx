import { drawAsImage, Group, Skia, SkImage } from '@shopify/react-native-skia';

import { TrackState } from '@/sources/types';
import { hexToHsl, neutral, Palette, palette, quantize } from '@/theme/color';
import { RECORD_R } from '@/theme/geometry';
import { RecordDesign, recordDesigns } from '@/theme/tokens';

import { Disc } from './Disc';
import { Faces } from './faces';
import { Art, SleeveArt } from './SleeveArt';

/** Everything the deck shows for one track. Label, record and sleeve switch together from one of these. */
export interface Bundle {
  key: string;
  state: TrackState;
  art: Art;
  palette: Palette;
  disc: SkImage | null;
}

export const trackKey = (s: TrackState) => `${s.track}|${s.artist}|${s.artworkUrl ?? ''}|${s.signedOut ? 'out' : ''}`;

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const images = new Map<string, Promise<SkImage | null>>();
function loadImage(url: string) {
  let p = images.get(url);
  if (!p) {
    p = Skia.Data.fromURI(url).then((d) => Skia.Image.MakeImageFromEncoded(d)).catch(() => null);
    images.set(url, p);
  }
  return p;
}

async function artFor(s: TrackState): Promise<Art> {
  if (s.artworkUrl) {
    const image = await loadImage(s.artworkUrl);
    if (image) return { kind: 'image', image };
  }
  if (s.colors && s.motif) return { kind: 'demo', track: s.track, artist: s.artist, colors: s.colors, motif: s.motif, seed: (hash(s.track) % 50) + 2 };
  return { kind: 'placeholder', subtitle: s.signedOut ? 'NOT CONNECTED' : 'NOTHING PLAYING' };
}

const palettes = new Map<string, Palette>();
let warned = false;

/** Two vinyl colours from the art (DESIGN.md → Album colours), cached per art. */
async function paletteFor(s: TrackState, art: Art, faces: Faces): Promise<Palette> {
  const id = art.kind === 'image' ? s.artworkUrl! : art.kind === 'demo' ? `demo:${art.track}` : 'placeholder';
  const cached = palettes.get(id);
  if (cached) return cached;
  const fallback = s.colors ? palette(hexToHsl(s.colors[0]), hexToHsl(s.colors[1])) : neutral;
  let result = fallback;
  try {
    const small = await drawAsImage(<Group transform={[{ scale: 48 / 600 }]}><SleeveArt art={art} faces={faces} /></Group>, { width: 48, height: 48 });
    const px = small?.readPixels();
    const q = px && quantize(px instanceof Float32Array ? Array.from(px, (v) => v * 255) : px);
    if (q) result = palette(q[0], q[1]);
  } catch (e) {
    if (!warned) console.warn('Album colours: could not read pixels', e);
    warned = true;
  }
  palettes.set(id, result);
  return result;
}

/** Bake the turning part of the record (pattern, dust, label) at `k` pixels per deck unit. */
export function bakeDisc(s: TrackState, pal: Palette, design: RecordDesign, faces: Faces, k: number, pt: number) {
  const size = Math.ceil(2 * RECORD_R * k);
  const seed = (hash(`${s.track}|${s.artist}`) % 1000) * 7 + recordDesigns.findIndex((d) => d.id === design) * 13 + 3;
  return drawAsImage(
    <Group transform={[{ scale: k }]}>
      <Disc title={s.track} artist={s.artist} design={design} palette={pal} seed={seed} faces={faces} pt={pt} />
    </Group>,
    { width: size, height: size },
  );
}

export async function prepareBundle(s: TrackState, design: RecordDesign, faces: Faces, k: number, pt: number): Promise<Bundle> {
  const art = await artFor(s);
  const pal = await paletteFor(s, art, faces);
  const disc = await bakeDisc(s, pal, design, faces, k, pt);
  return { key: trackKey(s), state: s, art, palette: pal, disc };
}
