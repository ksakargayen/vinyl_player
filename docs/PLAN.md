# Plan

Status key: [ ] todo, [x] done. Update this file as you go.
Source of truth for the look and behaviour: `design/prototype.html` + `design/screens/`.

## Phase 0 – Setup  ✅
- [x] Scaffold Expo + TypeScript + Expo Router. `scheme: "vinylplayer"`, `ios.supportsTablet: true`,
      bundle id `com.kundan.vinylplayer`, all orientations on iPad.
- [x] Install Skia, Reanimated, auth-session, crypto, secure-store, haptics, keep-awake, audio, font.
- [x] Skia on web (CanvasKit loaded before first render).
- [x] `src/theme/tokens.ts`; Fraunces font.
- [x] `git init`, first commit.
_Web verified. iPad/iPhone simulators not checked: Xcode is not installed on this Mac._

## Phase 1 – Old player UI  ✅ (superseded by the Redesign below)
Built for the old design: wood deck, `PlayerPanel` with seek bar, mood switch, 33/45 speed, Focus mode,
queue list. Keep `DemoSource`, `MusicSource`, sounds, haptics and storage; the panel UI goes away.
_Web matched the old prototype. fps, iOS, audio and haptics were not checked (no Xcode, headless Chrome)._

## Phase 2 – Spotify  ✅
- [x] Spike: all player endpoints returned 200 for the owner account on web (2026-12-12).
- [x] Auth with PKCE; redirects `vinylplayer://callback` and `http(s)://<origin>/callback`; refresh tokens.
- [x] `SpotifySource`: polling, interpolated progress, album art.
- [x] Controls with optimistic UI; empty/error states; sign out.
- [ ] Optional (web, desktop only): Spotify Web Playback SDK so the browser itself becomes a device.

## Redesign – top-down deck  ⬅ current priority
Replace the UI with the design in `design/prototype.html` (spec: `docs/DESIGN.md`). Compare against
`design/screens/` at every step.
- [x] Remove the old UI: side panel, seek bar, queue list, mood switch / mood theming, speed switch,
      Focus mode, transport row (likely `PlayerPanel`, `QueueList`, `SeekBar`, `Seg`, `Transport`,
      `use-mood`, mood parts of `Room`/`Turntable`). Speed is fixed at 33⅓.
- [x] Layout: deck in 1000 × 760 design units scaled to fit; sleeve fully visible (right in landscape,
      bottom in portrait; zoom out so it is never cropped), per DESIGN.md → Layout. Fixed warm table lighting.
- [x] Static deck (draw once): matte-black plinth, hinges, grain, platter rim with strobe dots and red
      glow, mat, tonearm base, cue socket, slider slot + scale, wells, engraving, window light.
- [x] Record: rotating layers (pattern, light variation, dust, scratches, label) + static translucent
      grooves, light streak and spindle. Spin on the UI thread with eased speed.
- [x] Record designs on the slider: **Classic** (black), **Marble**, **Splatter**, seeded per track +
      design. Pre-render the pattern when the track or design changes, never per frame.
- [x] Album colours: extract two colours from the album art (DESIGN.md → Album colours); label ring and
      ink follow them. Works for demo art and Spotify art.
- [x] Tonearm: new geometry (pivot 830,175, length 490, rest 87.66°), arm + separate shadow layer,
      play / stop / track-change sequences, follows progress.
- [x] Deck controls: source knob top-left (Demo ↔ Spotify; turning to Spotify starts sign-in if needed),
      Start/Stop, Previous/Next (bottom right), record design slider (drag with detents, tap labels,
      arrow keys), Crackle with LED, tap-the-record. Press animations, clicks, haptics.
- [x] Sleeve: generated demo art or Spotify art; slides out while the arm lifts; label, record and
      sleeve switch on the same frame; slides back in.
- [x] Hint line (fades) and toast. Sign out: long-press the source knob (confirm in a small dialog).
- [x] Persist record design and crackle on/off. Keep the screen awake while playing.
- [x] Update `docs/ARCHITECTURE.md`.
**Done when:** demo and Spotify modes match `design/screens/` on web (desktop, iPad portrait/landscape,
phone sizes); the spin is a steady 60 fps (Chrome performance panel); record and sleeve always change
together; `npx tsc --noEmit` and `npx expo lint` pass.
_2026-12-13: web demo mode matches `design/screens/` 01–07 at desktop, iPad portrait and phone landscape
sizes; spin measured at a steady 16.7 ms/frame (headless Chrome on the Mac GPU); record, label and sleeve
switch on the same render; tsc and lint pass. Not yet checked: Spotify mode with real album art (needs a
signed-in browser), long-press sign-out, sound and haptics, iPad/iPhone simulators (no Xcode)._

## Phase 3 – Ship to own devices
- [ ] Web: workflow + base path done and export checked locally. Still to do: deploy, add the Pages URL as
      a Spotify redirect URI, Add-to-Home-Screen icon (from a render of the deck).
- [ ] iOS (needs Xcode first): app icon + splash from a render of the deck. Install on iPad and iPhone with
      `npx expo run:ios --device` (free Apple ID; Developer Mode on device; trust the developer
      profile in Settings > General > VPN & Device Management). Check spin fps on the device.
- [ ] `docs/REINSTALL.md`: the weekly reinstall steps (free signing expires after 7 days).

## Later (not now)
Spotify iOS SDK via a custom Expo module (instant state, no polling) · Apple Music · own photographed
textures / Blender model (see the parked 3D prototype) · paid Developer Program for TestFlight /
App Store · Android.
