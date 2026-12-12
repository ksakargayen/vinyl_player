# Design

Reference: `design/prototype.html` (open in a browser; tap the record). Mood colors: `design/tokens.ts`.
Inspiration: warm, cinematic photos of turntables – a dark room lit by one lamp or low sun, glossy black
vinyl catching streaks of light, wood or red lacquer plinth, chrome tonearm, red cartridge.

## Scene
- Room: very dark warm background, a soft lamp glow top-left, a fainter glow bottom-right, ~10 slow-drifting
  blurred bokeh dots, a fine film-grain overlay (~8% opacity).
- Turntable is the hero. Panel is smoked glass (blurred, dark, thin warm border) with brass controls.
- Type: Fraunces italic for titles and the label; system sans for everything else; small caps-style
  kickers in brass with wide letter spacing.

## Turntable geometry (design space 640 × 520, scale to fit; keep the aspect ratio)
- Plinth: full area, rounded 26, wood/lacquer gradient + stretched-noise wood grain; inner plate inset 16.
  Top bevel highlight, darker bottom edge.
- Platter: centre (270, 260), r 226, chrome rim, 120 strobe dots at r 220.5, soft shadow below.
- Record: r 215. Fine concentric grooves; darker track gaps at ~61%, 75%, 87% of radius; lead-in edge.
  ~30 dust specks between label and edge (they rotate with the record and make the spin visible).
- Label: r 78 (36.3% of the record diameter). Paper texture, ring in `labelRing`, ring text
  "SIDE A · 33⅓ RPM · STEREO · LONG PLAYING · HOUSE RECORDS ·", title (Fraunces italic) and artist.
  With real album art: art fills the label as a circle, keep a thin ring.
- Spindle: chrome dot at the centre, above the label.
- Sheen: two light streaks on opposite sides (conic, ~16° wide, centred at `sheenAngleDeg` and +180°),
  plus a wider faint pair. **The sheen does not rotate** – the record spins under it. Masked to the
  grooved area (not the label, not the edge). Blend: screen.
- Light rays: two diagonal stripes (≈118°) over the whole deck, soft-light blend. Warm glint top-right.
  Vignette towards the edges.
- Tonearm: pivot (570, 90), length to stylus 330, chrome tube, counterweight with ridges behind the
  pivot, slight bend before a dark headshell with finger lift and a red cartridge. Drop shadow.
- Details: start/stop knob (60, 466), speed knob (112, 466) whose tick turns for 45, amber LED (146, 466)
  lit while the motor runs, pitch slider at x≈600, anti-skate dial, lift lever, arm rest at (545, 380),
  "Model 33" engraved bottom-right. No real brand names anywhere.

## Tonearm math
Pivot P, record centre C, stylus length L, D = |P − C|, α = atan2(C.y − P.y, C.x − P.x).
For progress p in [0, 1], target groove radius r = 200 − 105·p.
angle = α − acos((D² + L² − r²) / (2·D·L)) (radians; rotate the arm by this from the +x axis).
Rest angle = 95°.

## Motion
- Play: arm lifts and swings to the current groove (~1.1 s ease-in-out, shadow grows mid-move as if
  lifted), drops (needle thump + haptic), crackle fades in. Motor spins up from 0 to speed over ~1.5 s.
- Pause: arm returns to rest (~0.9 s), crackle fades out, motor spins down over ~2 s.
- Track change: arm returns, label/sleeve swap, arm cues again if it was playing.
- 33⅓ rpm = 200°/s, 45 rpm = 270°/s.
- While playing, the arm follows progress continuously.
- Sleeve in the panel: the record slides ~14px out of the sleeve while playing.
- Mood change: colors cross-fade ~0.8 s.
- Reduced motion: no spin, no drift, instant arm moves.

## Sound
- Crackle: quiet loop of hiss + sparse pops (band-limited ~700 Hz–6.5 kHz). Toggle, on by default.
- Needle drop: short low thump (~95 → 38 Hz, ~0.25 s).
- iOS: audio session must **mix with others** so it never stops Spotify.

## Panel
Sleeve art (track gradient or album art) with the record peeking out, kicker ("Now playing" / "Cueing…"
/ "Now on the deck"), title, artist · track; seek bar; prev / big brass play-pause / next; Mood
(Ember · Walnut · Golden hour); Speed (33⅓ · 45); Crackle; Focus; Source (Demo · Spotify); queue list.
Focus mode hides the panel, enlarges the turntable, shows the title and artist underneath, and has an
"Exit focus" button.
