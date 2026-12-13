# Design

Source of truth: `design/prototype.html` (open in a browser). Screenshots: `design/screens/`.
Colours and fixed values: `design/tokens.ts`.

## Scene
- **Table:** dark warm wood surface seen from above, lit by one warm lamp from the top-left (soft amber glow
  top-left, fainter glow bottom-right, very faint wood streaks, vignette). The lighting is fixed; it does
  not change with any control.
- **Deck:** top-down matte-black direct-drive turntable, the hero. Fine matte grain, a thin light edge,
  two hinge blocks on the top edge, soft large drop shadow onto the table.
- **Window light:** two faint diagonal stripes (~118°) over the deck plus a warm glow top-left. Plain
  alpha, no blend modes.
- **Sleeve:** the album sleeve rests beside the deck, tilted and 100% visible, never cropped (see Layout).
- **Hint line:** one small line top-left ("Start/Stop to play · the knob picks the source · the slider
  picks the record") that fades after the first interaction or 9 s. No title/heading.
- **Toast:** small pill at the top centre for messages (e.g. Spotify not connected / no active device).

## Layout
Deck design space is **1000 × 760** (plinth occupies y 20–760; hinges stick out above it). Scale it
uniformly to fit; all positions below are in this space.
- **Zoom-out rule: the whole sleeve must always be on-screen.** Rotated bounding box = K × sleeve, K = 1.1.
- **Landscape** (width ≥ 1.05 × height): margin m = max(14, 3% of the short side), gap g = 0.6 m.
  Deck height = min(H − 2m, (W − 2m − g) / (1000/760 + 0.86 K)); sleeve size = 0.86 × deck height.
  Deck + gap + sleeve (K × size) form one group centred horizontally; sleeve vertically centred + 4% of
  deck height, rotated −4°.
- **Portrait:** sleeve size = min(0.6 W, 0.3 H, (W − 2m) / K), bottom-right inside the margin, rotated −6°.
  Deck width = W − 2m, shrunk if needed to fit in H − K × sleeve − 3m, centred in the space above.
- Phone landscape uses the landscape rule (see `design/screens/06-phone-landscape.png`).

## Deck parts (static)
- **Platter:** centre (400, 395). Rim annulus r 300–338, near-black, thin silver rings at r 301 and r 337,
  three rows of white strobe dots at r 308 / 317 / 326 (170 / 176 / 182 dots, dot r 1.7). The rim does
  not rotate (as if lit by the strobe). Red strobe glow on the rim at (138, 578). Black felt mat r 300.
- **Tonearm base:** at the pivot (830, 175): plate r 106, inner dial r 72 with 36 tick marks (every third
  longer). Arm rest at about (817, 536), under the arm when parked.
- **Cue-lamp socket:** small recessed circle at (640, 92).
- **Engraving** bottom-left: "Model 33" (Fraunces italic, ~17) at (215, 747) and "DIRECT DRIVE" (small
  caps-style, spaced) at (300, 746). No other brand marks.
- All control text is small, spaced, light grey "engraved" lettering.

## Controls (all on the deck, all operable)
| Control | Where (deck units) | Behaviour |
|---|---|---|
| **Source knob** | centre (95, 110), Ø 62, in a recessed well r 44 | Knurled rotary knob with a white pointer. Tap toggles **Demo ↔ Spotify**; knob turns to −135° (Demo) / +135° (Spotify) with a slight overshoot spring. Labels "DEMO" and "SPOTIFY" below it (~x 54 and 113, y 160); the active one is bright. |
| **Start/Stop** | x 32–136, y 660–730, in a recessed well x 22–158, y 650–738 | Square raised button, label "START/STOP". Press sinks it ~3 units. Toggles play/pause. Tapping the record does the same. |
| **Previous / Next** | well x 640–794, y 688–738; buttons 64 × 35 at x 647 and 721, y 695 | Small raised buttons with ⏮ / ⏭ icons. Next = next track. Previous = restart if > 3 s played, else previous track. |
| **Record design slider** | slot x 928–962, y 322–598; thumb 56 × 30 centred x 945 | Vertical fader with three detents at y **355 Classic**, **460 Marble**, **565 Splatter**; labels left of the scale (right-aligned at x ≈ 902), active label bright. Drag (snaps to nearest on release, springy), tap a label, or arrow keys. Caption "RECORD" at y 618. Persist the choice. |
| **Crackle** | round button centre (945, 670), Ø 40; red LED at (898, 670) | Toggles the crackle sound; LED lit when on. Caption "CRACKLE". |

There is **no speed control**: the record always plays at 33⅓ rpm. There is no side panel, no track
list and no focus mode. Every control makes a short mechanical click sound when pressed.

## Record
- **Size:** r 292 at the platter centre. Label r ≈ 95 (label inset 33.7% of the record's box).
- **Layers, bottom to top:**
  1. Record pattern (rotates) – see Record designs.
  2. Light variation: faint uneven bright sectors (conic) – rotates, makes the spin visible.
  3. Dust (~46 specks, 1–2 px) and fine scratch arcs (~16) – rotate.
  4. Label (rotates): cream paper (#fffaf0 → #efe5d3) with faint rings, ring band in the album's main
     colour, ring text "SIDE A · 33⅓ RPM · STEREO · LONG PLAYING · HOUSE RECORDS ·", "SIDE A", a bar
     with a dot (makes the spin visible), title (Fraunces italic) and artist. Ink is a very dark shade of
     the album colour.
  5. Grooves (static, translucent so the colour shows through): fine concentric lines
     (dark ~34% / light ~5%), three lighter track gaps, a dark run-out ring around the label area, and a
     dark edge. Grooves are rotationally symmetric so they need not rotate.
  6. Light streak (static): two opposite conic streaks (~16° wide, centred at 300° and 120°), warm
     colour, ~55% opacity, masked to the grooved area. The record spins under it.
- **Spindle:** chrome dot at the centre, above everything, static.

## Record designs (the slider)
All take their colours from the current album art, so the record matches the sleeve. Each pattern is
seeded by track + design, so different albums look different and the same album always looks the same.
1. **Classic** – plain black vinyl (radial #1e1e20 → #151517 → #0b0b0c). Only the label ring uses the
   album colour.
2. **Marble** – base = album colour A (radial, lighter centre). On top, ~34 soft ellipses in colour B,
   dark A, cream (hsl 40 40% 93%), light B and light A, laid tangentially around the centre, then warped
   with fractal-noise displacement (frequency ~0.06, strength ~16% of the radius) and a slight blur, so
   they read as swirls. Clipped to the disc.
3. **Splatter** – base = colour A. ~40 hard-edged splats in B, light B, cream and near-black (sizes
   0.4–4% of the diameter, biased small), each with a few small satellite droplets, spread over the
   grooved area.

## Album colours (dynamic)
Extract two colours from every album art image:
1. Draw the art at 48 × 48, bucket pixels by 4 bits per channel.
2. Score = pixel count × (0.25 + saturation); buckets that are near black or near white (lightness
   < 0.08 or > 0.92) score ×0.2.
3. Colour A = top bucket. Colour B = the next bucket whose RGB distance from A is > 70 (else A).
4. Tune for vinyl: A lightness clamped to 0.42–0.60 and saturation ≥ 0.5 if it has colour; B lightness
   0.20–0.72. If A and B are too similar (hue < 18° and lightness < 0.15 apart), shift B's lightness by
   ±0.26.
5. Label ring = A slightly darker; label ink = A at lightness ~0.18.
Use the album's known colours (or a neutral grey) as a fallback until extraction finishes.

## Tonearm
- Pivot P = (830, 175). Stylus distance L = 490. Record centre C = (400, 395).
- D = |P − C|, α = atan2(C.y − P.y, C.x − P.x). For progress p ∈ [0, 1] the groove radius is
  r = 285 − 165·p and the arm angle (degrees, screen coordinates, 0° = +x, clockwise) is
  α − acos((D² + L² − r²) / (2·D·L)).
- **Rest angle 87.66°** (arm hanging down the right side, headshell near (850, 665)).
- Shape (drawn with the stylus at (490, 0) in arm space): knurled counterweight behind the pivot, gimbal
  block, black S-shaped tube with a thin highlight, a small silver collar near the end, black headshell
  angled −20° with a finger lift, black cartridge with a small circular mark (not a real brand).
- **Shadow:** a separate blurred silhouette offset down-right; offset grows and fades while the arm is
  lifted (offset ≈ 0.7%→1.9% × 1.4%→3.6% of the deck, opacity 0.65→0.4 at the top of the lift).
- While playing the arm follows progress continuously.

## Motion
- **Spin:** 33⅓ rpm = 200°/s. Speed eases towards its target (spin-up time constant ~0.6 s, spin-down
  ~0.5 s), so it starts and stops like a real platter.
- **Play:** platter spins up; arm swings to the current groove over ~1.3 s (ease in-out, lift curve),
  then drops: needle-drop thump, crackle fades in.
- **Stop:** crackle fades out, platter spins down, arm returns to rest over ~1.0 s.
- **Track change (Previous / Next / track end):**
  1. Arm lifts back to rest (~0.85 s); at the same time the sleeve slides out (off the screen edge; --out = (W − sleeveLeft)/sleeve + 12%).
  2. When the arm reaches rest: label text, record colours/pattern and sleeve art all switch on the
     **same frame**, and the sleeve slides back in (~0.7 s, ease-out).
  3. If it was playing, play again.
  With Spotify, load the new art and extract its colours **before** step 2 so nothing lags.
- **Demo auto-advance:** at the end of a track, go to the next one; after the last, return to the first
  and stop.
- **Source change:** the sleeve slides out and back with the new source's art.
- **Slider:** thumb springs to the detent; the record pattern redraws immediately.

## Sound
- **Crackle:** quiet loop of hiss + sparse pops (band-limited ~700 Hz–6.5 kHz). On by default.
- **Needle drop:** short low thump (~95 → 38 Hz, ~0.25 s) when the arm lands.
- **Clicks:** very short (~40 ms) square-wave clicks: Start/Stop ~1.4 kHz, buttons ~1.8 kHz, knob ~900 Hz,
  slider detent ~600 Hz.
- iOS: audio session must **mix with others** so it never stops Spotify. Haptic tap on needle drop and on
  each control press (iOS).

## Sleeve
- Square, slight shadow, cardboard edge (thin light inner border, faint inner shading), a faint ring-wear
  circle and a soft diagonal sheen over the art.
- Demo art (generated): two-colour gradient, a simple motif (sun, waves, stripes, moon, rings), title in
  Fraunces italic and artist in spaced caps at the top-left (the part that stays on screen), "33⅓ · LONG
  PLAYING" at the bottom, paper grain.
- Spotify: the album image fills the sleeve.

## Spotify mode (app)
- Knob to Spotify → sign in if needed, then show the current playback: album art on the sleeve, colours
  on the record, title/artist on the label, arm at the current progress.
- Start/Stop = play/pause on the active Spotify device; Previous/Next = Spotify previous/next.
- No active device → arm at rest, platter stopped, toast "Open Spotify on any device and press play".
- The record design slider applies to Spotify albums too.
- In the web prototype Spotify only shows a grey placeholder sleeve and a toast; the app does the real
  thing.

## Accessibility
Each control has an accessible label; the slider is an adjustable control (values Classic / Marble /
Splatter); the record is a button ("Record: tap to start or stop"); the toast is announced politely.
