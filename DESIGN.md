# DESIGN.md — A Level Physics Simulations · direction "Instrument"

The design rules every simulation follows. All values live as CSS variables in
`core/styles.css`; canvas code reads them through `core/theme.js`, so **styles.css is the
only place a colour or font is defined**. Section layout follows the DESIGN.md template
from VoltAgent/awesome-design-md. Visual rules draw on Leonxlnx/taste-skill and on the
Linear and Raycast design write-ups, adapted for a teaching tool (no brand is copied).

## 1. Visual theme and atmosphere
A dark lab instrument, like an oscilloscope. The page is a ladder of near-black surfaces
separated by 1 px hairlines; the simulation canvas is the darkest surface, so the bright
physics colours on it are the only saturated colour on screen. The interface itself is
neutral: **colour always means physics**. No decoration, no gradients, no scroll effects.

## 2. Colour palette and roles

### Surfaces and text (darkest → lightest)
| Token | Hex | Role |
|---|---|---|
| `--canvas` | `#07090b` | Simulation canvas, text areas |
| `--bg` | `#0c0e11` | Page background |
| `--surface` | `#13161a` | Cards, header, legend bar |
| `--surface-2` | `#1a1e23` | Secondary buttons, selected toggle |
| `--raised` | `#262b32` | Hover, selected segment |
| `--line` | `#262b32` | Card borders, dividers |
| `--line-strong` | `#5d6671` | Control borders (≥ 3 : 1 against surfaces) |
| `--ink` | `#eef0f2` | Text, headings, focus ring, primary button fill |
| `--muted` | `#a3acb6` | Labels, secondary text (7.9 : 1) |
| `--subtle` | `#7d8590` | Inactive step labels only (4.9 : 1) |
| `--warn` | `#ff8a73` | Status: "Hit a plate", "Make a prediction first" |

There is **no accent colour**. The primary button (Play) is an ink-filled button with dark
text; selection and focus are shown with ink, not colour. This keeps every hue free to
carry a physics meaning.

### Physics meaning (same in every simulation)
Okabe–Ito based (colour-blind safe), brightened for a dark canvas. Colour is never the only
cue: every arrow has a text label, every charge shows its sign, and a legend sits under the canvas.

| Meaning | Token | Hex | Used for |
|---|---|---|---|
| Velocity **v** | `--phys-v` | `#eef0f2` | Velocity arrow, speed graph line |
| Electric | `--phys-E` | `#f5b83d` | Field lines, electric force F<sub>E</sub>, E-region tint |
| Magnetic | `--phys-B` | `#3ddc97` | Field symbols, magnetic force F<sub>B</sub>, B-region tint |
| Positive charge | `--phys-plus` | `#ff6b5a` | Positive particle/plate, always with “+” |
| Negative charge | `--phys-minus` | `#5aa9ff` | Negative particle/plate, always with “−” |
| Path | `--phys-path` | `#8a919c` | Trail |

All physics colours have ≥ 6 : 1 contrast on the canvas. Never violet or lavender.
Never give two meanings the same colour. New meanings are added to this table first.

## 3. Typography
- **IBM Plex Sans** for everything, **IBM Plex Mono** for numbers, units and canvas labels.
  Self-hosted in `core/fonts/` (latin subset, 3 files, ~75 KB, SIL Open Font License), so
  the site works offline and on slow school Wi-Fi.
- Weights 400 and 500 only. No bold (700+).
- Scale: page title 40 px (28 px on phones), letter-spacing −0.025 em · card title 17 px ·
  body 16 px, line-height 1.55 · labels 14 px · small/eyebrow 13 px. Nothing under 12 px.
- Numbers: readout values 19 px Plex Mono 500; exponents use `<sup>`, units sit in a smaller
  muted `<small>`; a value never wraps away from its unit. Minus signs are true “−”.

## 4. Component styling
- **Primary button** (one per view: Play): ink fill, dark text, 44 px tall, 6 px radius.
- **Secondary buttons**: `--surface-2` fill, `--line-strong` border. Hover → `--raised`; press moves 1 px.
- **Toggle chips**: 44 px tall, muted text and border; selected = ink text + ink border.
- **Segmented switch** (mode): chips inside one rounded track; selected segment = `--raised`.
- **Sliders**: label left (muted), value right (mono, ink), track uses ink.
- **Predict panel**: three sections, all visible. Predict is optional and never locks Play;
  tapping a lettered answer (A–D) immediately marks it ✓ or ✗, marks the correct answer, and
  explains the misconception. Explain asks a question and reveals a model answer on request —
  students don't type anything. Right/wrong is shown with symbols and ink, never colour.
- **Cards**: `--surface`, 1 px `--line`, 10 px radius, 24 px padding (16 on phones). Never a card in a card.
- **Focus**: 2 px ink outline, 2 px offset, on every interactive element.

## 5. Layout principles
- Spacing scale 4 · 8 · 12 · 16 · 24 · 32 · 48 px (`--s1`…`--s7`).
- Radii: 6 px controls, 10 px cards, 999 px tags.
- Page: max width 1320 px, 32 px gutter (16 on phones). Title row = eyebrow + title, mode switch at right.
- Wide (≥ 960 px): canvas block (canvas + legend + Play bar) and measurement/graph cards on the
  left; Predict panel and Settings in a 380 px right column.
- **Phone order** (the teaching flow): title → mode → canvas + Play → Predict → Settings → measurements → graph.

## 6. Depth and elevation
Flat. Depth comes from the surface ladder (section 2) and hairlines, never shadows. The one
exception is a soft glow on the moving particle, like a trace on an oscilloscope.

## 7. Do's and don'ts
**Do**
- Use colour only for physics meaning; keep the interface neutral.
- Show a unit on every quantity; label every arrow and charge; keep the legend visible.
- Keep the canvas to scale and say so (5 mm grid, scale bar).
- Announce simulation status to screen readers (`aria-live`).

**Don't**
- Add an accent colour, gradients, drop shadows, or scroll animations.
- Use font weights above 500, or fonts other than IBM Plex.
- Use `transition: all`, `outline: none`, or `user-scalable=no`.
- Make touch targets smaller than 44 px or control borders below 3 : 1 contrast.

## 8. Responsive behaviour
- Breakpoints: 600 px (phone tweaks), 760 px (measurement cards stack), 960 px (two columns).
- Test widths: 1440, 1024, 768, 390, 320 px. No sideways scroll at 320 px.
- Canvas keeps 16 : 10 and is capped at 64 % of the screen height so Play stays visible.
- Swiping over the canvas scrolls the page (`touch-action: manipulation`).

## 9. Agent prompt guide
Building a new simulation: reuse `/core/`; read colours with `cssVar('--phys-…')` and fonts with
`font()` from `core/theme.js` — never hard-code a hex value in JavaScript; add any new physics
meaning to section 2 first; follow the phone order in section 5; check section 7 at the widths in section 8.
