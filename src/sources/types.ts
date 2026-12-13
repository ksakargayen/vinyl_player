export interface TrackState {
  track: string;
  artist: string;
  album: string;
  artworkUrl?: string;
  /** Demo tracks have no artwork; they carry a gradient and a motif for generated sleeve art. */
  colors?: [string, string];
  motif?: 'sun' | 'waves' | 'stripes' | 'moon' | 'rings';
  durationMs: number;
  progressMs: number;
  isPlaying: boolean;
  /** Date.now() when progressMs was measured; interpolate from here. */
  updatedAt: number;
  /** Set when there is nothing to show: signed out, no device, errors. */
  message?: string;
  signedOut?: boolean;
}

export interface MusicSource {
  readonly state: TrackState;
  play(): void;
  pause(): void;
  next(): void;
  previous(): void;
  seek(ms: number): void;
  subscribe(listener: (s: TrackState) => void): () => void;
}

export const progressNow = (s: TrackState) =>
  Math.min(s.durationMs, s.progressMs + (s.isPlaying ? Date.now() - s.updatedAt : 0));
