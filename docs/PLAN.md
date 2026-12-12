# Plan

Status key: [ ] todo, [x] done. Update this file as you go.

## Phase 0 – Setup
- [x] Scaffold Expo + TypeScript + Expo Router (see CLAUDE.md scaffolding note). `scheme: "vinylplayer"`,
      `ios.supportsTablet: true`, bundle id `com.kundan.vinylplayer`, all orientations on iPad.
- [x] Install: `@shopify/react-native-skia`, `react-native-reanimated`, `expo-auth-session`,
      `expo-crypto`, `expo-secure-store`, `expo-haptics`, `expo-keep-awake`, `expo-audio`, `expo-font`.
      Use `npx expo install` so versions match the SDK.
- [x] Skia on web: load CanvasKit before rendering the player (e.g. `WithSkiaWeb` or `LoadSkiaWeb()`
      in a web-only root file). Confirm a Skia canvas renders on web and iOS.
- [x] `src/theme/tokens.ts` from `design/tokens.ts`; Fraunces font via `expo-font` (or
      `@expo-google-fonts/fraunces`).
- [x] `git init`, first commit.
**Done when:** blank app with a Skia test shape runs on web (127.0.0.1:8081), iPad simulator and
iPhone simulator. _Web verified. iPad/iPhone simulators not checked: Xcode is not installed on this Mac._

## Phase 1 – Vinyl player UI (demo data)
- [x] `MusicSource` interface in `src/sources/types.ts`:
      `state` (track, artist, album, artworkUrl, durationMs, progressMs, isPlaying, updatedAt),
      `play() pause() next() previous() seek(ms)`, `subscribe(listener)`.
- [x] `DemoSource` with the six fictional tracks from the prototype (no audio), driving progress itself.
- [x] `Turntable` (Skia): plinth with wood grain, plate, platter rim with strobe dots, record with grooves,
      track gaps, dust, label, spindle, static sheen, light rays, vignette. See DESIGN.md.
- [x] Label shows album art in a circle when the source has it, otherwise the mood label with
      ring text + title.
- [x] Spin: angular velocity eases up (~1.5 s) and down (~2 s); 33⅓ / 45 rpm. Arm: cue, lift, drop,
      tracks progress, returns on pause/track change, with shadow growing while lifted.
- [x] `PlayerPanel`: sleeve art (record slides out while playing), title/artist, seek bar, prev /
      play-pause / next, mood switch, speed, crackle toggle, Focus mode, track/queue list.
- [x] Layouts: iPad landscape = turntable left, panel right. iPad portrait and iPhone portrait = stacked.
      iPhone landscape = Focus-style turntable only. Focus mode keeps the screen awake.
- [x] Haptic tap on needle drop (iOS). Crackle loop + needle-drop sound (bundle small audio files;
      generate them with a script if needed). Crackle must mix with other audio, never interrupt Spotify.
- [x] Persist mood, speed, crackle setting (SecureStore/AsyncStorage on iOS, localStorage on web).
**Done when:** demo mode matches `design/prototype.html` on web, iPad and iPhone simulators at
60 fps, with reduced motion respected. _Web matches visually (screenshots at desktop, iPad-portrait and phone sizes);
fps, iOS simulators, audio and haptics not yet checked: no Xcode, no speakers in headless Chrome._

## Phase 2 – Spotify
- [x] FIRST: spike that confirms the Web API player endpoints work for a new Development Mode app
      (see SPOTIFY.md "Verify first"). Report back before building more if anything is blocked.
      _2026-12-12: all player endpoints returned 200 for the owner account on web._
- [x] Auth with PKCE via `expo-auth-session`. Redirects: `vinylplayer://callback` (iOS) and
      `http(s)://<origin>/callback` (web). Refresh tokens; store in SecureStore (iOS) / localStorage (web).
- [x] `SpotifySource`: poll `GET /me/player` (1 s while playing, 5 s paused, stop in background),
      interpolate progress between polls, map album art to label + sleeve.
- [x] Controls: play, pause, next, previous, seek. Optimistic UI, then reconcile with next poll.
- [x] Empty/error states: not signed in, no active device ("Open Spotify on any device and press play"),
      Premium required, rate limited (respect Retry-After), token expired.
- [x] Source switch in the panel: Demo / Spotify. Sign out.
- [ ] Optional (web, desktop only): Spotify Web Playback SDK so the browser itself becomes a device.
**Done when:** playing a song in the Spotify app on the iPhone shows it on the record within ~1 s on
web and iPad, and the controls work.

## Phase 3 – Ship to own devices
- [ ] Web (workflow + base path done and export checked locally; not yet deployed, no Add-to-Home-Screen icon): `npx expo export -p web`, GitHub Pages deploy (GitHub Action), correct base path, SPA
      fallback for `/callback`. Add the Pages URL as a Spotify redirect URI. Add-to-Home-Screen icon.
- [ ] iOS: app icon + splash in the warm style. Install on iPad and iPhone with
      `npx expo run:ios --device` (free Apple ID; Developer Mode on device; trust the developer
      profile in Settings > General > VPN & Device Management).
- [ ] `docs/REINSTALL.md`: the weekly reinstall steps (free signing expires after 7 days).

## Later (not now)
Spotify iOS SDK via a custom Expo module (instant state, no polling) · Apple Music · paid Developer
Program for TestFlight / App Store · Android.
