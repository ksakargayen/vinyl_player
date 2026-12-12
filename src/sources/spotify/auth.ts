import { exchangeCodeAsync, makeRedirectUri, refreshAsync, useAuthRequest } from 'expo-auth-session';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { getItem, setItem } from '@/storage';

export const clientId = process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_ID ?? '';
export const discovery = {
  authorizationEndpoint: 'https://accounts.spotify.com/authorize',
  tokenEndpoint: 'https://accounts.spotify.com/api/token',
};
const scopes = ['user-read-playback-state', 'user-modify-playback-state', 'user-read-currently-playing'];
// vinylplayer://callback on iOS, <origin><baseUrl>/callback on web (baseUrl is set only for the Pages build).
export const redirectUri = makeRedirectUri({
  scheme: 'vinylplayer',
  path: Platform.OS === 'web' ? `${process.env.EXPO_BASE_URL ?? ''}/callback` : 'callback',
});

interface Tokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number; // ms
}

const KEY = 'spotify-tokens';
let cached: Tokens | null = null;

async function save(t: Tokens | null) {
  cached = t;
  await setItem(KEY, t ? JSON.stringify(t) : '');
}

async function load(): Promise<Tokens | null> {
  if (cached) return cached;
  const raw = await getItem(KEY);
  try {
    cached = raw ? JSON.parse(raw) : null;
  } catch {
    cached = null;
  }
  return cached;
}

const toTokens = (r: { accessToken: string; refreshToken?: string; expiresIn?: number }, prevRefresh?: string): Tokens => ({
  accessToken: r.accessToken,
  // Spotify may omit a new refresh token on refresh; keep the old one.
  refreshToken: r.refreshToken ?? prevRefresh,
  expiresAt: Date.now() + (r.expiresIn ?? 3600) * 1000,
});

/** A valid access token, refreshed ~60 s before expiry. Null when signed out. */
export async function getAccessToken(force = false): Promise<string | null> {
  const t = await load();
  if (!t) return null;
  if (!force && Date.now() < t.expiresAt - 60_000) return t.accessToken;
  if (!t.refreshToken) return null;
  try {
    const r = await refreshAsync({ clientId, refreshToken: t.refreshToken }, discovery);
    const next = toTokens(r, t.refreshToken);
    await save(next);
    return next.accessToken;
  } catch {
    await save(null);
    return null;
  }
}

export const signOut = () => save(null);

/** Sign-in state plus a `signIn` that runs the PKCE flow. */
export function useSpotifyAuth() {
  const [request, response, promptAsync] = useAuthRequest({ clientId, scopes, usePKCE: true, redirectUri }, discovery);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    load().then((t) => setSignedIn(!!t));
  }, []);

  useEffect(() => {
    if (response?.type !== 'success' || !request?.codeVerifier) return;
    exchangeCodeAsync(
      { clientId, code: response.params.code, redirectUri, extraParams: { code_verifier: request.codeVerifier } },
      discovery,
    )
      .then((r) => save(toTokens(r)))
      .then(() => setSignedIn(true))
      .catch((e) => setError(String(e?.message ?? e)));
  }, [response, request]);

  return {
    ready: !!request && !!clientId,
    signedIn,
    error: response?.type === 'error' ? (response.error?.message ?? 'Sign-in failed') : error,
    signIn: () => promptAsync(),
    signOut: () => signOut().then(() => setSignedIn(false)),
  };
}
