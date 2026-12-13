# Architecture

How the code fits together, what each technology is for, and how to run, debug, test and audit it.
Look and motion live in `DESIGN.md`, Spotify setup in `SPOTIFY.md`, tasks in `PLAN.md`.

## 1. Code flow

One rule drives the shape of the app: **the UI never talks to Spotify directly.** Everything
goes through a `MusicSource`. The source knob on the deck picks `DemoSource` or `SpotifySource`.

```
 DemoSource ─┐                                   ┌─► prepareBundle (art → colours → baked record)
             ├─► TrackState ─► useSourceState ───┤        │
 SpotifySource ┘   (snapshot)      (Player)      └─► useDeck ──► shown Bundle ──► Deck (Skia) + Sleeve
   ▲                                                 │  arm, spin, phase           label · record · sleeve
   │                                                 └─► useSounds (crackle, thump), haptics, keep-awake
   └──── play / pause / next / previous ◄──── DeckHits (Start/Stop, ⏮ ⏭, record tap, knob, slider, crackle)
```

**`TrackState`** (`src/sources/types.ts`) is the only data that crosses the boundary: track, artist,
album, artwork URL (Spotify) or colours + motif (demo), duration, `progressMs`, `isPlaying`, `updatedAt`.
Live progress is never stored; it is `progressMs + (now - updatedAt)`, computed on the UI thread.

**`Bundle`** (`src/components/deck/content.tsx`) is everything the deck shows for one track: the
`TrackState` for the label, the sleeve `Art`, the two album colours, and the baked record image.
Label, record and sleeve all render from the one `shown` bundle, so they always change together.

### Following one tap on "Next"

1. `DeckHits` → `Player` handler → `source.next()`. The source emits a new `TrackState`.
2. `useDeck` sees a new track key. At once: arm back to rest (0.85 s), sleeve slides out, and
   `prepareBundle` starts: load the art (Spotify image via `Skia.Data.fromURI`, or the generated demo
   art), draw it at 48 × 48 and extract two colours (`theme/color.ts`), bake the turning part of the
   record with those colours (`Disc` → `drawAsImage`).
3. When the arm is at rest **and** the bundle is ready (or after 1.5 s), `shown` switches in one
   `setState`: label, record and sleeve art change on the same frame, the sleeve slides back in.
4. If it was playing, the arm cues to the groove (1.3 s), then `phase = 'playing'` → needle thump,
   haptic, crackle fades in. While playing the arm follows `armAngle(progress)`.

Changing the record design (slider) re-bakes the record for the shown track without moving the arm.

### Two threads, on purpose

| Thread | Owns | Where |
|---|---|---|
| JS (React) | Sources, phases, timers, preparing bundles | `Player`, `useDeck` effects, `content.tsx` |
| UI (Reanimated) | Platter angle and eased speed, arm angle, arm shadow lift, knob turn, slider thumb, button presses | `useDeck` frame callback, shared values in `Player` |

Skia reads the shared values directly, so animation never re-renders React. The record keeps
spinning with Reduce Motion on (it is the point of the app); only the sleeve slide and springs shorten.

### What is drawn when (keep frames cheap)

The deck is four stacked layers in deck units (1000 × 760, scaled to fit):
1. **Base canvas** (`DeckBase`): plinth, platter, strobe dots, wells, engraving. No animated props,
   so it renders once per size.
2. **Animated canvas**: the baked record image (rotated), baked grooves and sheen, baked arm and
   blurred arm shadow (transformed), spindle. Only images are drawn per frame.
3. **Controls canvas** (`DeckControls` + `Fx` window light): redraws only while a control moves.
4. **Touch targets** (`DeckHits`): invisible React Native views, at least 44 pt.

Static images are baked once per size with `useBaked` / `drawAsImage`. Do not add blend modes,
backdrop blur or per-frame noise shaders to the animated canvas.

## 2. File map

| Path | Responsibility |
|---|---|
| `src/app/_layout.tsx` | Root layout; loads the Fraunces font for React Native text |
| `src/app/index.tsx` / `index.web.tsx` | Entry. The web file loads CanvasKit (Skia's WASM) before the first Skia render |
| `src/app/callback.tsx` | Web OAuth return page; hands the code back to the opener |
| `src/components/Player.tsx` | The screen: sources, settings, layout (deck + sleeve), handlers, sounds, toasts |
| `src/components/Room.tsx` | The table: lamp glows, wood streaks, vignette, deck shadow |
| `src/components/Sleeve.tsx` | Tilted, fully visible sleeve; slides off-screen during a change |
| `src/components/Hint.tsx`, `Toast.tsx`, `ConfirmDialog.tsx` | Hint line, message pill, sign-out confirm |
| `src/components/deck/Deck.tsx` | Composes the deck layers above |
| `src/components/deck/DeckBase.tsx` | Static deck parts |
| `src/components/deck/DeckControls.tsx` / `DeckHits.tsx` | Drawn controls / their touch targets (slider drag, keys) |
| `src/components/deck/Disc.tsx`, `VinylPattern.tsx`, `Label.tsx` | The turning record: Classic / Marble / Splatter, dust, scratches, label |
| `src/components/deck/Grooves.tsx` | Static grooves and light streak |
| `src/components/deck/ArmShape.tsx` | Tonearm and its shadow silhouette (arm space) |
| `src/components/deck/SleeveArt.tsx` | Generated demo art, Spotify image, placeholder; sleeve overlay |
| `src/components/deck/content.tsx` | `prepareBundle`: art → colours → baked record; caches |
| `src/components/deck/faces.ts`, `SpacedText.tsx`, `use-baked.tsx` | Bundled fonts for Skia, letter-spaced text, bake helper |
| `src/hooks/use-deck.ts` | Platter, arm and swap sequencing (`rest → dropping → playing → lifting`) |
| `src/hooks/use-sounds.ts` | Crackle loop, needle thump, control clicks; mixes with other apps |
| `src/hooks/use-settings.ts` | Record design, crackle, source; persisted |
| `src/hooks/use-source.ts` / `use-keys(.web).ts` | Subscribes React to a source / Space key on web |
| `src/sources/…` | `MusicSource`, `DemoSource`, Spotify auth and polling (unchanged by the redesign) |
| `src/theme/tokens.ts`, `geometry.ts`, `color.ts` | Values from `design/tokens.ts`; deck geometry and `armAngle()`; album-colour extraction |
| `src/storage.ts` / `storage.web.ts` | SecureStore on iOS, `localStorage` on web (same API) |
| `assets/audio/*.wav` | Generated by `scripts/make-audio.mjs` (crackle, thump, clicks) |
| `public/canvaskit.wasm` | Skia for web; served from the base path |

Platform differences use `*.web.ts(x)` files, not `Platform.OS` checks (one exception: the web
redirect URI in `auth.ts`).

## 3. Tech stack

| Technology | What it does here |
|---|---|
| **Expo (SDK 58) + React Native** | One codebase for web, iPad and iPhone; dev server, native build, static web export |
| **Expo Router** | File-based routes under `src/app`. Only `/` and `/callback` exist |
| **TypeScript (strict)** | Typing. `npx tsc --noEmit` is the type check |
| **@shopify/react-native-skia** | Draws the whole turntable: record, grooves, sheen, arm, lighting. On web it runs on CanvasKit |
| **react-native-reanimated** | Shared values and worklets: the 60 fps loop, knob, slider, button presses, sleeve slide |
| **React Compiler** (on in `app.json`) | Auto-memoises components. It treats code as pure, so `Date.now()` in render gets cached (hence progress lives in state), and it forbids `sv.value = x`: use `sv.set(x)` / `sv.get()` |
| **expo-auth-session / expo-crypto / expo-web-browser** | Spotify login with PKCE; the browser popup on web |
| **expo-secure-store** | Tokens and settings on iOS (`localStorage` on web) |
| **expo-audio** | Crackle and thump. Audio mode is `mixWithOthers` so Spotify is never interrupted |
| **expo-haptics, expo-keep-awake** | Taps on needle drop and control presses (iOS); keeps the screen on while playing |
| **@expo-google-fonts/fraunces + inter** | Fraunces italic and Inter, loaded into Skia with `useTypeface` (Skia on web has no system fonts) |
| **Spotify Web API** | Now-playing and remote control via Spotify Connect, called from JavaScript. No backend, no client secret |

## 4. Run

```sh
npm install
cp .env.example .env        # then set EXPO_PUBLIC_SPOTIFY_CLIENT_ID (only needed for Spotify mode)
npx expo start --web        # open http://127.0.0.1:8081  (not localhost)
```

- Restart the dev server after changing `.env`.
- iOS simulator: `npx expo run:ios` (needs full **Xcode**, not just Command Line Tools).
- Real iPad/iPhone with a free Apple ID: `npx expo run:ios --device` (re-install after 7 days).
- Static web build: `npx expo export -p web` → `dist/`. GitHub Pages build: `BASE_URL=/vinyl_player` (read by `app.config.js`; dev stays at `/`).
  `.github/workflows/pages.yml` deploys on push to `main`; it needs repo variable `SPOTIFY_CLIENT_ID` and
  redirect URI `https://ksakargayen.github.io/vinyl_player/callback` in the Spotify dashboard.
- Spotify needs these redirect URIs in the dashboard: `http://127.0.0.1:8081/callback` and
  `vinylplayer://callback`.

## 5. Debug

- **Page is blank or throws on web.** Open the browser console. Skia's web `Canvas` puts `style`
  straight on the DOM node, so pass a plain object (an array or `StyleSheet.absoluteFill` throws
  "Failed to set an indexed property").
- **Buttons don't respond on web.** Something is on top. Skia's web `Canvas` ignores `pointerEvents`;
  wrap it in a `View pointerEvents="none"` (see `Room.tsx`). Check with
  `document.elementFromPoint(x, y)`.
- **Spotify says redirect URI mismatch.** You opened `localhost`. Use `127.0.0.1`.
- **Spotify shows "Sign in" after signing in.** Tokens are in `localStorage` (`spotify-tokens`); clear it
  and sign in again. A refresh failure signs you out on purpose.
- **No sound on web.** Browsers block audio until a tap; the first play tap unlocks it.
- **Edits don't show up.** Run `npx expo start` without `CI=1`; CI mode disables file watching.
- **Animation feels wrong.** Everything moving is in `useDeck`'s frame callback and the transforms in
  `Deck.tsx`. Timings live in `theme/tokens.ts` (`motion`); arm math in `geometry.ts`.
- **Skia text spacing drifts.** Fonts are sized in deck units and scaled, so `faces.ts` turns off
  hinting; keep it off.
- **Record and sleeve out of sync.** They must both come from `deck.shown`; never read the live
  `TrackState` for anything drawn on the record or sleeve.
- **Gradient looks off in Skia.** Skia interpolates colours with alpha; fade-outs use the same colour at
  alpha 0, not `transparent`.

Headless browser driver (screenshots plus real mouse clicks):

```sh
node --env-file=.scratch/drive.env scripts/drive-web.mjs 1180 820 .scratch/vp click:96,678 wait:2500 shot:playing evalfile:.scratch/text.js
```

`evalfile:` runs a JavaScript expression from a file in the page (Promises are awaited), e.g.
`.scratch/text.js` containing `document.body.innerText`. There is no inline `eval:` step on purpose.

Prints console errors at the end. Output goes to `.scratch/` (git-ignored). The default renderer is
SwiftShader (CPU); `ANGLE=metal` in `.scratch/drive.env` uses the Mac's GPU, which frame-rate checks
need. `.scratch/drive.env` holds `URL=http://127.0.0.1:8081` and `ANGLE=metal`. Rules for using the driver
are in `CLAUDE.md` → Scratch work.
Compare shots against `design/screens/`.

## 6. Test

**There are no automated tests yet.** What is checked today:

| Check | Command | Catches |
|---|---|---|
| Types | `npx tsc --noEmit` | Type errors, wrong props |
| Lint | `npx expo lint` | Includes React Compiler rules (impure render, shared-value writes) |
| Visual and behaviour on web | `scripts/drive-web.mjs` | Render errors, clicks, state changes, layouts at any size |
| By hand | Real browser, simulators | Sound, haptics, feel, 60 fps |

Not covered: iOS (needs Xcode), audio output, reduced-motion behaviour, Spotify album art on the deck
(needs a signed-in browser). Frame rate: measured with `ANGLE=metal` (steady 16.7 ms while spinning).

Best first unit tests (pure logic, cheap): `quantize` / `palette` in `theme/color.ts`; `armAngle()` for
p = 0, 0.5, 1; `DemoSource` (next at the end wraps and stops, previous after 3 s restarts, pause freezes
progress); `toState()` in `SpotifySource` (track, episode, ad, missing fields). Use Jest with `jest-expo` when adding them.

Before calling a phase done (from `CLAUDE.md`): tsc, lint, then web plus iPad and iPhone simulators.

## 7. Audit

| What | How |
|---|---|
| Dependency vulnerabilities | `npm audit` (expect noise from dev tooling; look at what ships) |
| Outdated Expo packages | `npx expo install --check` |
| Secrets | `.env` is git-ignored. The Client ID is public by design; there is no secret. Never commit tokens. `git log -p -- .env` should be empty |
| Whole-repo review | `/ponytail-audit` (bugs, risk, bloat, one-shot report) |
| Change review | `/code-review` for correctness; `/security-review` for auth and token handling |
| Token handling | `src/sources/spotify/auth.ts`: PKCE only, tokens in SecureStore/`localStorage`, one refresh then sign-out |
| Accessibility | Tap targets ≥ 44 pt, labelled buttons, reduced motion stops spin and makes arm moves instant. Check these when adding UI |
