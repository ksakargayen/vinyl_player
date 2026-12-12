# Vinyl Player

A music player that shows what Spotify is playing as a vinyl record on a turntable: spinning disc,
tonearm that tracks progress, warm cinematic look. One codebase for **web, iPad and iPhone**.

## Read first
- `docs/PLAN.md` – phases, tasks and acceptance criteria. Work phase by phase; tick items off there.
- `docs/DESIGN.md` – the look: moods, geometry, motion, sound. `design/prototype.html` is the
  approved reference (open it in a browser). `design/tokens.ts` holds the mood colors.
- `docs/SPOTIFY.md` – Spotify setup, auth, endpoints, polling and error handling.
- `docs/ARCHITECTURE.md` – code flow, file map, tech stack, and how to run, debug, test and audit.
  Update it when the structure changes.

## Decisions (do not change without asking)
- **Stack:** Expo (React Native) + TypeScript + Expo Router. Targets: web, iOS (iPad + iPhone).
- **Graphics:** `@shopify/react-native-skia` for the record, tonearm, sheen and light; `react-native-reanimated`
  for motion. Skia runs on web through CanvasKit (load it before first render).
- **Music source:** Spotify only, through the **Spotify Web API** from JavaScript (PKCE, no client secret,
  no backend). It controls the Spotify app through Spotify Connect. Apple Music is out of scope for now.
- **Source abstraction:** UI talks to a `MusicSource` interface (`src/sources/`), with `DemoSource` and
  `SpotifySource`. Never call Spotify from components directly.
- **No paid Apple Developer Program.** iOS builds run locally with a free Apple ID:
  `npx expo run:ios --device`. No EAS Build for devices, no TestFlight, no App Store. Free-signed apps
  expire after 7 days. Do not add capabilities that need a paid account (push, App Groups, iCloud, etc.).
- **Web hosting:** static export (`npx expo export -p web`) deployed to GitHub Pages.
- Spotify Development Mode needs the owner's Premium account and allows only a handful of users. Fine,
  this is a personal app.

## Conventions
- TypeScript strict. Functional components, hooks. Keep files small; one component per file.
- Platform-specific code via `*.web.ts` / `*.ios.ts` files, not scattered `Platform.OS` checks.
- Config through `EXPO_PUBLIC_SPOTIFY_CLIENT_ID` in `.env` (see `.env.example`). The Client ID is not a
  secret, but keep `.env` out of git anyway. Never commit tokens.
- Respect reduced motion (no spinning, instant arm moves) and keep tap targets at least 44pt.
- Before calling a phase done: run `npx tsc --noEmit`, `npx expo lint`, and check web + iPad simulator
  + iPhone simulator.

## Commands
- `npx expo start` – dev server. **Open web at http://127.0.0.1:8081**, not localhost (Spotify only
  accepts the loopback IP for http redirects).
- `npx expo run:ios` – simulator build. `npx expo run:ios --device` – install on a connected iPad/iPhone.
- `npx expo export -p web` – static web build into `dist/`.

## Scaffolding note
This folder already has docs and design files, so create the app in a temp folder and move it in:
`npx create-expo-app@latest _app --template default` then move `_app/*` and dotfiles up, merging
`.gitignore`, and delete `_app`. Then `git init`. Use `scheme: "vinylplayer"` in app config.
