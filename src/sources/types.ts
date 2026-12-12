export interface TrackState {
  track: string;
  artist: string;
  album: string;
  artworkUrl?: string;
  /** Demo tracks have no artwork; they carry a gradient for the sleeve instead. */
  colors?: [string, string];
  durationMs: number;
  progressMs: number;
  isPlaying: boolean;
  /** Date.now() when progressMs was measured; interpolate from here. */
  updatedAt: number;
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
