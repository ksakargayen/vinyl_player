# Vinyl Player

A music player that shows what is playing as a vinyl record on a top-down, matte-black direct-drive
turntable. Every control is on the deck itself; there is no side panel. The record sleeve rests beside
the deck, fully visible (never cropped), showing the album art. One codebase for **web, iPad and iPhone**.

## Current state
Phases 0–2 were built for an **older design** (wood deck + side panel with mood, speed, focus, queue).
That design is replaced by the top-down deck below. **Next job: the Redesign phase in `docs/PLAN.md`.**
Keep the working parts (sources, Spotify auth/polling, storage, sounds, Pages workflow); replace the UI.

## Source of truth
- **`design/prototype.html` is the approved design and behaviour.** Open it in a browser and use it. When
  the docs and the prototype disagree, the prototype wins; tell the user about the mismatch.
- `design/screens/` – reference screenshots (landscape, portrait, phone, each record design). Compare your
  build against them.
- `docs/DESIGN.md` – exact geometry, controls, record designs, colour extraction, motion, sound.
- `docs/PLAN.md` – phases, tasks and acceptance criteria. Work phase by phase; tick items off there.
- `docs/SPOTIFY.md` – Spotify setup, auth, endpoints, polling, error handling, album-art colours.
- `docs/ARCHITECTURE.md` – code flow, file map, tech stack, and how to run, debug, test and audit.
  Update it when the structure changes (the redesign changes it a lot).
- `design/tokens.ts` – colours and fixed values.
- `design/prototype-3d.html` is a **parked** 3D experiment. Do not build from it.

## Decisions (do not change without asking)
- **Stack:** Expo (React Native) + TypeScript + Expo Router. Targets: web, iOS (iPad + iPhone).
- **Graphics:** `@shopify/react-native-skia` for the deck, record, tonearm and sleeve; `react-native-reanimated`
  for motion (spin, arm, slider, sleeve). Skia runs on web through CanvasKit (load it before first render).
  Controls are real touchable components positioned over the Skia canvas in deck coordinates.
- **Music source:** Spotify only, through the **Spotify Web API** from JavaScript (PKCE, no client secret,
  no backend). It controls the Spotify app through Spotify Connect. Apple Music is out of scope.
- **Source abstraction:** UI talks to a `MusicSource` interface (`src/sources/`), with `DemoSource` and
  `SpotifySource`. The source knob switches between them. Never call Spotify from components directly.
- **No paid Apple Developer Program.** iOS builds run locally with a free Apple ID:
  `npx expo run:ios --device`. No EAS Build for devices, no TestFlight, no App Store. Free-signed apps
  expire after 7 days. Do not add capabilities that need a paid account (push, App Groups, iCloud, etc.).
- **Web hosting:** static export (`npx expo export -p web`) deployed to GitHub Pages.
- Spotify Development Mode needs the owner's Premium account and allows only a handful of users. Fine,
  this is a personal app.

## Design rules that are easy to get wrong
- **The record must spin perfectly smoothly.** Drive rotation on the UI thread (Reanimated shared value /
  Skia), never from React state or a JS timer. The spin speed eases up and down, it never jumps.
- **Nothing expensive per frame.** The prototype stuttered until these were removed: full-screen
  blend modes, backdrop blur, SVG filters that re-render every frame, an animated grain overlay. Bake
  static things (deck, grain, arm shadow shape, record pattern) once into images/pictures; only
  transform them while animating.
- **Keep the record spinning even when Reduce Motion is on** – the spin is the point of the app. Reduce
  Motion may shorten other animations (sleeve slide, slider spring).
- **Record and sleeve change together.** On a track change the new album art is loaded and its colours
  extracted first; then the label, record colours and sleeve art switch on the same frame (see DESIGN.md).
- **Originality.** No real brand names, logos or copied artwork. The deck is "Model 33". All textures and
  art are generated or are the user's own.

## Conventions
- TypeScript strict. Functional components, hooks. Keep files small; one component per file.
- Platform-specific code via `*.web.ts` / `*.ios.ts` files, not scattered `Platform.OS` checks.
- Config through `EXPO_PUBLIC_SPOTIFY_CLIENT_ID` in `.env` (see `.env.example`). The Client ID is not a
  secret, but keep `.env` out of git anyway. Never commit tokens.
- Tap targets at least 44pt on phone (enlarge hit areas beyond the drawn control where needed).
- Before calling a phase done: run `npx tsc --noEmit`, `npx expo lint`, and check web + iPad simulator
  + iPhone simulator against `design/screens/`.

## Commands
- `npx expo start` – dev server. **Open web at http://127.0.0.1:8081**, not localhost (Spotify only
  accepts the loopback IP for http redirects).
- `npx expo run:ios` – simulator build. `npx expo run:ios --device` – install on a connected iPad/iPhone.
- `npx expo export -p web` – static web build into `dist/`.

## Scratch work and the web driver
- Temporary files (screenshots, logs, test scripts, browser profiles) go in `.scratch/` (git-ignored),
  never `/tmp` or other folders outside the repo.
- Run the headless-browser driver as
  `node --env-file=.scratch/drive.env scripts/drive-web.mjs <w> <h> .scratch/<name> <steps…>`.
  `.scratch/drive.env` holds `URL` and `ANGLE` (`metal` for GPU rendering).
- Never prefix commands with environment variables (`URL=… node …`); put them in an env file.
- Never pass inline JavaScript to the driver. Write it to `.scratch/<name>.js` and use
  `evalfile:.scratch/<name>.js`. If a step you need does not exist, add it to the driver first.
- Use literal relative paths in commands; do not assign paths to shell variables.

## Environment notes
- Xcode is not installed on this Mac yet, so iOS simulators/devices cannot be checked. Say so instead of
  claiming iOS works; the user will install Xcode before Phase 3 iOS.
