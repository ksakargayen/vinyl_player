import { AppState } from 'react-native';

import { MusicSource, progressNow, TrackState } from '../types';
import { getAccessToken } from './auth';

const API = 'https://api.spotify.com/v1';

const empty = (message: string, signedOut = false): TrackState => ({
  track: 'Nothing playing', artist: '', album: '', durationMs: 1, progressMs: 0, isPlaying: false,
  updatedAt: Date.now(), message, signedOut,
});

function toState(j: any): TrackState {
  const item = j.item;
  if (!item) return empty(j.currently_playing_type === 'ad' ? 'An ad is playing on Spotify.' : 'Nothing is playing on Spotify.');
  const episode = item.type === 'episode';
  const images: { url: string; width: number }[] = (episode ? item.images : item.album?.images) ?? [];
  return {
    track: item.name,
    artist: episode ? item.show?.name ?? '' : item.artists.map((a: any) => a.name).join(', '),
    album: episode ? 'Podcast' : item.album?.name ?? '',
    artworkUrl: images[0]?.url, // largest (~640 px)
    durationMs: item.duration_ms || 1,
    progressMs: j.progress_ms ?? 0,
    isPlaying: !!j.is_playing,
    updatedAt: Date.now(),
  };
}

/** Polls GET /me/player (1 s playing, 5 s paused, stopped in background) and controls Spotify Connect. */
export class SpotifySource implements MusicSource {
  state = empty('Loading…');
  private listeners = new Set<(s: TrackState) => void>();
  private timer?: ReturnType<typeof setTimeout>;
  private backoff = 0;
  private active = AppState.currentState !== 'background';
  private appSub?: { remove(): void };

  private set(s: TrackState) {
    this.state = s;
    this.listeners.forEach((l) => l(s));
  }

  private schedule(ms: number) {
    clearTimeout(this.timer);
    if (this.listeners.size && this.active) this.timer = setTimeout(() => this.poll(), ms);
  }

  /** Authorized call. Retries once with a fresh token on 401. Returns null when signed out. */
  private async call(method: string, path: string): Promise<Response | null> {
    for (const force of [false, true]) {
      const token = await getAccessToken(force);
      if (!token) return null;
      const r = await fetch(API + path, { method, headers: { Authorization: `Bearer ${token}` } });
      if (r.status !== 401) return r;
    }
    return null;
  }

  poll = async () => {
    let next = this.state.isPlaying ? 1000 : 5000;
    try {
      const r = await this.call('GET', '/me/player?additional_types=episode');
      if (!r) {
        this.set(empty('Sign in to show what Spotify is playing.', true));
        return; // nothing to poll until signed in again
      }
      if (r.status === 200) {
        this.backoff = 0;
        const s = toState(await r.json());
        this.set(s);
        next = s.isPlaying ? 1000 : 5000;
      } else if (r.status === 204) {
        this.backoff = 0;
        this.set(empty('Open Spotify on any device and press play.'));
      } else if (r.status === 429) {
        next = (Number(r.headers.get('Retry-After')) || 5) * 1000;
        this.set({ ...this.state, message: 'Spotify asked us to slow down. Retrying shortly.' });
      } else if (r.status === 403) {
        this.set(empty('This Spotify account can’t be used here (Premium required, or not added to the app).'));
        next = 30_000;
      } else {
        throw new Error(String(r.status));
      }
    } catch {
      this.backoff = Math.min(30_000, this.backoff ? this.backoff * 2 : 1000);
      next = this.backoff;
      this.set({ ...this.state, message: 'Can’t reach Spotify. Retrying…' });
    }
    this.schedule(next);
  };

  /** Optimistic update, then the API call, then a quick poll to reconcile. */
  private async control(method: string, path: string, optimistic?: Partial<TrackState>) {
    if (optimistic) this.set({ ...this.state, ...optimistic, updatedAt: Date.now() });
    const r = await this.call(method, path).catch(() => null);
    if (r?.status === 403) this.set({ ...this.state, message: 'Spotify Premium is required to control playback.' });
    else if (r?.status === 404) this.set({ ...this.state, message: 'Open Spotify on any device and press play.' });
    this.schedule(400);
  }

  play = () => this.control('PUT', '/me/player/play', { isPlaying: true, progressMs: progressNow(this.state) });
  pause = () => this.control('PUT', '/me/player/pause', { isPlaying: false, progressMs: progressNow(this.state) });
  next = () => this.control('POST', '/me/player/next');
  previous = () => this.control('POST', '/me/player/previous');
  seek = (ms: number) => this.control('PUT', `/me/player/seek?position_ms=${Math.round(ms)}`, { progressMs: ms });

  subscribe = (l: (s: TrackState) => void) => {
    this.listeners.add(l);
    if (this.listeners.size === 1) {
      this.appSub = AppState.addEventListener('change', (st) => {
        this.active = st === 'active';
        if (this.active) this.poll();
        else clearTimeout(this.timer);
      });
      this.poll();
    }
    return () => {
      this.listeners.delete(l);
      if (!this.listeners.size) {
        clearTimeout(this.timer);
        this.appSub?.remove();
      }
    };
  };
}
