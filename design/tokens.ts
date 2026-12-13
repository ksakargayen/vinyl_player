// Colours and fixed values from the approved prototype (design/prototype.html).
// Copy to src/theme/tokens.ts. Geometry is in deck design units (1000 x 760).

export const room = {
  background: '#120a05',
  lampGlow: 'rgba(255,150,60,0.36)',   // top-left
  fillGlow: 'rgba(255,110,40,0.12)',   // bottom-right
  windowStripe: 'rgba(255,185,115,0.09)',
  deckGlow: 'rgba(255,170,100,0.14)',
};

export const deck = {
  plinthTop: '#202022',
  plinthBottom: '#0d0d0e',
  edgeHighlight: 'rgba(255,255,255,0.09)',
  well: '#050505',
  rim: '#141415',
  rimRing: '#cfcfcf',
  strobeDot: '#e9e9e9',
  strobeGlow: '#ff2a1a',
  mat: '#121212',
  engraving: '#9c9c9c',
  engravingActive: '#f0f0f0',
  ledOff: '#3a1210',
  ledOn: '#ff3a26',
  buttonTop: '#2c2c2e',
  buttonBottom: '#161617',
};

export const record = {
  classic: ['#1e1e20', '#151517', '#0b0b0c'], // radial stops for the black record
  cream: 'hsl(40,40%,93%)',                   // marble/splatter accent
  ink: 'hsl(0,0%,8%)',                        // splatter dark drops
  labelPaper: ['#fffaf0', '#efe5d3'],
  sheen: 'rgba(255,210,160,0.45)',
  sheenAngleDeg: 300,
  sheenOpacity: 0.55,
  grooveDark: 'rgba(0,0,0,0.34)',
  grooveLight: 'rgba(255,255,255,0.05)',
};

export type RecordDesign = 'classic' | 'marble' | 'splatter';
export const recordDesigns: { id: RecordDesign; label: string; detentY: number }[] = [
  { id: 'classic', label: 'CLASSIC', detentY: 355 },
  { id: 'marble', label: 'MARBLE', detentY: 460 },
  { id: 'splatter', label: 'SPLATTER', detentY: 565 },
];
export const defaultRecordDesign: RecordDesign = 'marble';

export const geometry = {
  design: { width: 1000, height: 760 },
  platter: { cx: 400, cy: 395, rimInner: 300, rimOuter: 338, dotRows: [[308, 170], [317, 176], [326, 182]] },
  record: { r: 292, labelInsetPct: 33.7 },
  arm: { pivot: { x: 830, y: 175 }, length: 490, restDeg: 87.66, grooveOuter: 285, grooveInner: 120 },
  sourceKnob: { cx: 95, cy: 110, d: 62 },
  startStop: { x: 32, y: 660, w: 104, h: 70 },
  prevNext: { well: { x: 640, y: 688, w: 154, h: 50 }, prev: { x: 647, y: 695 }, next: { x: 721, y: 695 }, w: 64, h: 35 },
  slider: { x: 928, y: 322, w: 34, h: 276, thumbW: 56, thumbH: 30 },
  crackle: { cx: 945, cy: 670, d: 40, led: { cx: 898, cy: 670 } },
};

export const motion = {
  rpm: 33.333, degPerSec: 200,
  armPlayMs: 1300, armStopMs: 1000, armTrackChangeMs: 850,
  sleeveSlideMs: 700, sleeveOutPct: 30,
};

export const fonts = { display: 'Fraunces_500Medium_Italic' };
