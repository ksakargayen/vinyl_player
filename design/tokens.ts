// Mood palettes from the approved prototype (design/prototype.html). Move to src/theme/tokens.ts.
export type MoodName = 'ember' | 'walnut' | 'golden';

export interface Mood {
  label: string;
  room: string;        // page background
  glow: string;        // lamp glow, top-left
  glow2: string;       // secondary glow, bottom-right
  bokeh: string;       // soft background light dots
  plinthTop: string;   // wood/lacquer gradient start
  plinthBottom: string;// gradient end
  plate: string;       // top plate over the wood (alpha controls how much wood shows)
  sheen: string;       // light streak on the record
  sheenAngleDeg: number; // where the streak sits (0 = top, clockwise)
  ray: string;         // window-light stripes
  label: string;       // record label paper
  labelHighlight: string;
  labelRing: string;
  labelInk: string;
  brass: string;       // controls accent
}

export const moods: Record<MoodName, Mood> = {
  ember: {
    label: 'Ember', room: '#0c0605', glow: 'rgba(255,70,40,0.30)', glow2: 'rgba(255,140,60,0.16)',
    bokeh: 'rgba(255,90,60,0.6)', plinthTop: '#a81e15', plinthBottom: '#3f0806', plate: 'rgba(24,6,5,0.5)',
    sheen: 'rgba(255,195,150,0.55)', sheenAngleDeg: 15, ray: 'rgba(255,160,100,0.42)',
    label: '#efe2cb', labelHighlight: '#fff8ea', labelRing: '#c8281f', labelInk: '#6b2a1f', brass: '#e8b77c',
  },
  walnut: {
    label: 'Walnut', room: '#0f0905', glow: 'rgba(255,150,60,0.40)', glow2: 'rgba(255,110,40,0.14)',
    bokeh: 'rgba(255,170,80,0.55)', plinthTop: '#7c4623', plinthBottom: '#2a1509', plate: 'rgba(12,10,9,0.93)',
    sheen: 'rgba(255,210,160,0.5)', sheenAngleDeg: 300, ray: 'rgba(255,185,115,0.32)',
    label: '#ee5e28', labelHighlight: '#ff8b55', labelRing: '#c4461a', labelInk: '#3a1408', brass: '#e9b878',
  },
  golden: {
    label: 'Golden hour', room: '#0d0803', glow: 'rgba(255,190,90,0.42)', glow2: 'rgba(255,160,60,0.18)',
    bokeh: 'rgba(255,210,120,0.5)', plinthTop: '#b8782f', plinthBottom: '#4a290b', plate: 'rgba(60,35,12,0.12)',
    sheen: 'rgba(255,228,170,0.62)', sheenAngleDeg: 330, ray: 'rgba(255,215,140,0.55)',
    label: '#f1bf4b', labelHighlight: '#ffd978', labelRing: '#d29c32', labelInk: '#4a3208', brass: '#f0c47a',
  },
};

export const defaultMood: MoodName = 'walnut';

export const text = { cream: '#f3e7d3', muted: '#b3a08a', line: 'rgba(255,200,140,0.14)' };
