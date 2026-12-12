import { MusicSource, progressNow, TrackState } from './types';

export const demoTracks = [
  { track: 'Neon Lullaby', artist: 'Paper Satellites', s: 84, colors: ['#c0392b', '#4a0f0a'] },
  { track: 'Harbor Lights', artist: 'Velvet Harbor', s: 97, colors: ['#2f5d7c', '#0e1f2d'] },
  { track: 'Slow Motion Summer', artist: 'The Quiet Engines', s: 73, colors: ['#e0a43a', '#6b3a0c'] },
  { track: 'Paper Moon Cafe', artist: 'Mira Solano', s: 110, colors: ['#7a5a9c', '#2a1838'] },
  { track: 'Tides', artist: 'Low Tide Choir', s: 66, colors: ['#3c8a6e', '#0f2b22'] },
  { track: 'Static Bloom', artist: 'Amber Static', s: 92, colors: ['#d4677e', '#4a1622'] },
] as const;

export class DemoSource implements MusicSource {
  state!: TrackState;
  private index = 0;
  private listeners = new Set<(s: TrackState) => void>();
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.load(0, false);
  }

  /** Index into demoTracks, for the queue list. */
  get current() {
    return this.index;
  }

  private load(i: number, isPlaying: boolean) {
    this.index = (i + demoTracks.length) % demoTracks.length;
    const t = demoTracks[this.index];
    this.set({
      track: t.track, artist: t.artist, album: `Side A, track ${this.index + 1}`, colors: [...t.colors],
      durationMs: t.s * 1000, progressMs: 0, isPlaying, updatedAt: Date.now(),
    });
  }

  private set(s: TrackState) {
    this.state = s;
    clearTimeout(this.timer);
    if (s.isPlaying) {
      // Advance at the end of the track; the last track stops on the first.
      this.timer = setTimeout(() => this.index === demoTracks.length - 1
        ? this.load(0, false) : this.load(this.index + 1, true), s.durationMs - s.progressMs);
    }
    this.listeners.forEach((l) => l(s));
  }

  play = () => !this.state.isPlaying && this.set({ ...this.state, isPlaying: true, updatedAt: Date.now() });
  pause = () => this.state.isPlaying &&
    this.set({ ...this.state, progressMs: progressNow(this.state), isPlaying: false, updatedAt: Date.now() });
  next = () => this.load(this.index + 1, this.state.isPlaying);
  previous = () => progressNow(this.state) > 3000 ? this.seek(0) : this.load(this.index - 1, this.state.isPlaying);
  seek = (ms: number) => this.set({ ...this.state, progressMs: Math.max(0, Math.min(ms, this.state.durationMs)), updatedAt: Date.now() });
  jump = (i: number) => this.load(i, this.state.isPlaying);
  subscribe = (l: (s: TrackState) => void) => {
    this.listeners.add(l);
    return () => void this.listeners.delete(l);
  };
}
