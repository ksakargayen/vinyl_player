# Spotify

## Dashboard setup (owner does this once)
1. https://developer.spotify.com/dashboard → Create app (signed in with the **Premium** account).
2. APIs: tick **Web API** (and Web Playback SDK if doing the desktop-browser option).
3. Redirect URIs (must match exactly):
   - `http://127.0.0.1:8081/callback` – local web dev (Spotify rejects `localhost` for http)
   - `vinylplayer://callback` – iOS app
   - `https://<github-user>.github.io/<repo>/callback` – hosted web (add in Phase 3)
4. Copy the Client ID into `.env` as `EXPO_PUBLIC_SPOTIFY_CLIENT_ID`.
5. Users: Development Mode allows a few users. Add any extra Spotify accounts under User Management.

## Rules that apply (2026)
Since Feb 2026, new Development Mode apps need the owner to have Premium, are limited to one Client ID
per developer and very few users, and some Web API endpoints/fields were removed. Player endpoints are
assumed to still work. **Verify first.**

## Verify first (start of Phase 2)
With a token from the app, call and log status codes:
- `GET /v1/me/player` while music plays on the Spotify app → expect 200 with `item`, `progress_ms`.
- `PUT /v1/me/player/pause`, `PUT /v1/me/player/play`, `POST /v1/me/player/next`,
  `POST /v1/me/player/previous`, `PUT /v1/me/player/seek?position_ms=30000` → expect 204/200.
If any return 403/404 for reasons other than "no active device", stop and report.

## Auth
- Authorization Code with PKCE (`expo-auth-session`, `usePKCE: true`). No client secret anywhere.
- Scopes: `user-read-playback-state user-modify-playback-state user-read-currently-playing`.
  Add `streaming user-read-email user-read-private` only for the Web Playback SDK option.
- Endpoints: authorize `https://accounts.spotify.com/authorize`, token
  `https://accounts.spotify.com/api/token`. Refresh with `grant_type=refresh_token` + `client_id`.
- Refresh ~60 s before expiry; on 401 refresh once, then sign out.

## Now playing
- Poll `GET /v1/me/player` (includes device + `is_playing`). 1 s while playing, 5 s while paused,
  pause polling when the app is backgrounded or the tab hidden.
- 204 = no active device → show "Open Spotify on any device and press play".
- Interpolate: `progress = progress_ms + (now - fetchedAt)` while `is_playing`.
- Artwork: `item.album.images` (pick ~640px for the label, ~300px for the sleeve).
- Episodes/ads: `currently_playing_type` may be `episode` or `ad` – show a sensible fallback.

## Errors
403 Premium required / not allowed · 429 use `Retry-After` seconds · 5xx back off (1, 2, 4… s, max 30 s).

## Album art and the deck
- Pick the largest image in `item.album.images` (~640 px) for the sleeve and for colour extraction.
- **Colours:** draw the image into a 48 × 48 canvas/Skia surface and run the extraction in DESIGN.md →
  Album colours. On web the image must be loaded with `crossOrigin = "anonymous"`; Spotify's image CDN
  needs to allow CORS for that – verify it early. If reading pixels fails, fall back to a neutral grey
  pair and log it once.
- Cache colours per album id so they are extracted once.
- **Sync on track change:** when the polled `item.id` changes, start the arm/sleeve change at once, load
  the new image and extract colours meanwhile, and switch label, record and sleeve on the same frame only
  when both the arm is at rest and the image is ready (time out after ~1.5 s and switch anyway).
- Local files and episodes may have no image: use the grey placeholder sleeve and Classic colours.
