# ROADMAP — A Level Physics Simulations (9702, 2025–2027)

We work **one topic at a time**: detailed plan → approval → physics + tests → page →
preview review → commit. See CLAUDE.md for the full workflow.

> **Unverified:** the syllabus topic list and the PhET names below are from general knowledge,
> not checked against the official 2025–2027 syllabus or PhET's current catalogue. Check each
> when its simulation is planned.

## Status

| # | Simulation | Topics | Status |
|---|---|---|---|
| — | Charged particles in electric and magnetic fields | 18, 20 | ✅ Built, redesigned, pushed |
| 1a | Measurement Lab — length | 1 | ⏭ Next: detailed plan |
| 1b | Measurement Lab — time | 1 | Planned |
| 1c | Measurement Lab — mass, volume, angle, force | 1 | Planned |
| 2 | Projectiles and motion graphs | 2 | Planned |
| 3 | Stationary waves | 8 | Planned |
| 4 | I–V characteristics and resistivity | 9 | Planned |
| 5 | e.m.f., internal resistance, potential dividers | 10 | Planned |
| 6 | Hooke's law, stress and strain | 6 | Planned |
| 7 | Moments, equilibrium and upthrust | 4 | Planned |
| 8 | Energy transfers and power | 5 | Planned |
| 9 | Progressive waves, Doppler, polarisation | 7 | Planned |
| 10 | Two-source interference and diffraction grating | 8 | Planned |
| 11 | Collisions and momentum | 3 | Planned |
| 12 | Alpha-particle scattering and quarks | 11 | Planned |
| A2 | Phase 1–2 list below | 13–25 | Later |

---

## 1 · Measurement Lab (topic 1, plus practical skills) — three sessions

A virtual practical bench. No PhET equivalent (closest: *Vector Addition*, which is not about measurement).

### Instruments
| Instrument | Typical resolution | What the student does | Teaching point |
|---|---|---|---|
| Metre rule / 30 cm ruler | 1 mm | Align both ends, read both | Parallax (eye angle); worn zero end → measure from 10.0 cm |
| Vernier calipers | 0.1 mm (options 0.05, 0.02) | Drag jaw; outside/inside jaws, depth rod; zoom to find coinciding line | Main + vernier reading; zero error with jaws closed |
| Micrometer screw gauge | 0.01 mm | Turn thimble, use ratchet; sleeve + thimble; half-mm line | Zero error ±; over-tightening squashes soft objects |
| Digital stopwatch | displays 0.01 s | Tap start/stop on a pendulum or falling ball | Simulated reaction time (~0.1–0.3 s) dominates; time 20 swings |
| Analogue stopwatch | 0.1 / 0.2 s | Read the hand | Reading a dial |
| Top-pan balance | 0.1 g / 0.01 g | Place object, tare | Non-zero empty reading; why tare |
| Measuring cylinder | 1–2 cm³ | Read bottom of meniscus; displacement method | Parallax at the meniscus |
| Protractor | 1° | Ramp angle, pendulum release | Lining up the baseline |
| Newton meter | 0.1 N | Hang masses | Needle off zero before loading |
| *(later)* thermometer, analogue ammeter/voltmeter, oscilloscope | | | |

### Objects (hidden true values with realistic variation, seeded)
Large steel ball (~19 mm, vernier) · small ball bearing (~4–6 mm, micrometer) · wire (~0.2–0.5 mm,
micrometer at several points) · glass marble (~16 mm) · coin (diameter + thickness) · metal cylinder
(diameter, length, mass → density) · stack of paper (thickness of one sheet) · wooden block ·
pendulum and falling ball (timing) · irregular stone (displacement, density).

### Zero errors
Random or teacher-set ± zero error per instrument; "Check zero" step shows it; student chooses the
correction; feedback explains corrected = reading − zero error.
**Misconceptions:** "always add the zero error"; "averaging removes a zero error" (it is systematic).

### Scales and handling
Scales drawn to exact dimensions; zoom view (magnifier, pinch, scroll, ± buttons); drag jaws plus
fine-adjust ± buttons for phones; parallax control.

### Reading, checking, uncertainty notes
1. Student types a reading → checked: correct / too precise / misread, with a hint.
2. Uncertainty notes per instrument (resolution, typical uncertainty, why).
3. Repeated-readings table: mean, uncertainty = half the range, absolute / fractional / percentage.
4. Combining uncertainties: e.g. ρ = m/V with V ∝ d³ → 3 × %(d); sensible significant figures.
5. Precision vs accuracy target diagram from the student's own readings.

### Physics module `measurement.js` and tests
Vernier coincidence reading = gap rounded to resolution (thousands of random gaps) · micrometer
sleeve + thimble incl. either side of each half-mm mark · zero-error correction ± · rounding/decimal
places · uncertainty combination (products, quotients, powers) vs worked examples · half range ·
seeded reaction-time mean and spread within statistical tolerance · density.

### Predict examples (original)
- Digital stopwatch shows 2.47 s; uncertainty ≈ A 0.01 s · **B 0.2 s** · C 2.47 s · D 0 s.
- Calipers read −0.03 mm closed; ball reads 18.95 mm → **18.98 mm**.
- Timing 20 swings instead of 1 makes % uncertainty of one swing **smaller**.

### Sessions
**1a Length** (rule, vernier, micrometer, zero errors, objects, zoom, notes) ·
**1b Time** (stopwatches, pendulum/drop, reaction time, multiple oscillations) ·
**1c Mass, volume, angle, force** (balance, cylinder, protractor, newton meter, density + uncertainty workbook).

### To confirm with a teacher
Uncertainty for a single reading (smallest division or half); half-range convention for repeats;
exact list of instruments Cambridge expects.

---

## AS simulations 2–12

| # | Simulation | Topic | PhET (to check) | What ours adds | Tests | Misconception |
|---|---|---|---|---|---|---|
| 2 | Projectiles and motion graphs | 2 | *Projectile Motion* | Linked s–t, v–t, a–t graphs; air resistance and terminal velocity; SUVAT values | R = u²sin2θ/g, max height, flight time, terminal velocity, energy without drag | "At the top, velocity and acceleration are zero"; "heavier falls faster" |
| 3 | Stationary waves | 8 | *Wave on a String* (partly) | Open/closed pipes, nodes λ/2 apart, resonance tube, phase between points | fₙ = nv/2L (string, open pipe), (2n−1)v/4L (closed), node spacing; exact superposition | "All points have the same amplitude" |
| 4 | I–V characteristics and resistivity | 9 | *Resistance in a Wire*, *Ohm's Law* | Lamp, diode, thermistor I–V curves; drift speed v = I/(nAq) | R = ρL/A, ohmic linearity, lamp R rises, diode threshold, drift speed | "Electrons move at nearly light speed" |
| 5 | e.m.f., internal resistance, potential dividers | 10 | *Circuit Construction Kit: DC* | V–I graph with gradient −r; thermistor/LDR divider; Kirchhoff checks | V = E − Ir, max power at R = r, divider formula, Kirchhoff | "Terminal p.d. always equals e.m.f." |
| 6 | Hooke's law, stress and strain | 6 | *Hooke's Law* | Stress–strain curve, limit of proportionality vs elastic limit, plastic region, energy = area | F = kx, series/parallel springs, E = stress/strain, ½Fx, permanent extension | "Elastic limit = limit of proportionality" |
| 7 | Moments, equilibrium and upthrust | 4 | *Balancing Act*, *Buoyancy*, *Under Pressure* | Centre of gravity and toppling, couples, upthrust = ρgV, Δp = ρgΔh together | Moments balance, tipping angle, upthrust, pressure | "Upthrust increases with depth" |
| 8 | Energy transfers and power | 5 | *Energy Skate Park* | Friction and efficiency, P = Fv, energy bars vs time | Energy conserved without friction; loss = friction × distance; P = Fv | "Energy is used up" |
| 9 | Progressive waves, Doppler, polarisation | 7 | *Waves Intro* (partly) | Linked displacement–distance / –time graphs, I ∝ A², Doppler, Malus's law | v = fλ, phase = 2πΔx/λ, Doppler, I = I₀cos²θ | "Particles travel with the wave"; "source changes its frequency" |
| 10 | Two-source interference and diffraction grating | 8 | *Wave Interference* | λ = ax/D measurement, grating d sin θ = nλ, max order, path difference | Fringe positions, grating maxima, n_max < d/λ | "Spacing depends on slit width" |
| 11 | Collisions and momentum | 3 | *Collision Lab* | F–t graph (impulse = area), N3 force pairs, KE lost | Momentum conserved; elastic KE conserved and approach = separation speed; impulse | "Heavier object pushes harder" |
| 12 | Alpha-particle scattering and quarks | 11 | *Rutherford Scattering* | Closest approach, quark-composition checker, β-decay conservation | d = Qq/(4πε₀Eₖ), deflection angle vs analytic, quark charges | "Most alpha particles bounce back" |

---

## A2 (later)

**Phase 1 — PhET gaps:** Hall effect (20) · capacitor charge/discharge, τ = RC (19) · damped and
forced oscillations, resonance (17) · electromagnetic induction ε = BLv, Lenz (20) · a.c., rms and
rectification with smoothing (21) · radioactive decay with seeded randomness, half-life (23).

**Phase 2:** X-ray attenuation and ultrasound impedance (24) · gravitational fields and orbits (13) ·
thermodynamic p–V cycles (16) · stars and cosmology: Wien, Stefan–Boltzmann, redshift, Hubble (25) ·
point-charge fields and potential, completing topic 18.

**Probably skip / small tools:** gas properties (15), photoelectric effect and spectra (22) — PhET covers well.

---

## Shared `/core/` additions (build when first needed)
- Multi-line graphs, optional log scales, shared time cursor across linked graphs (#2, #8, #9, #11).
- Seeded random-number generator (Measurement Lab, #12, radioactive decay).
- Zoom/magnifier view and fine-adjust controls (Measurement Lab).
- Circuit-drawing helper (#4, #5, capacitors, a.c.).
- Wave-drawing helpers (#3, #9, #10).
- `?mode=` URL parameter to open a specific mode (for teachers' links).
- "Compare with PhET" note on each page; comparison table on the home page.

## Open items (not topic-specific)
- [ ] **Publish:** make the repo public and enable GitHub Pages (steps in README.md). *(owner)*
- [ ] **Teacher review** of questions and model answers in each `content.js`. *(owner)*
- [ ] **Real-device test:** a school laptop and a low-cost phone. *(owner)*
- [ ] **Verify syllabus sub-section numbers** in code comments against the 2025–2027 syllabus. *(owner)*
- [ ] Restyle or delete `core/demo.html` (developer-only page, still in the old style).
- [ ] Charged-particles sim: hide "Press Play to see it happen" once playing; add `?mode=` links.
- [ ] Add the "Compare with PhET" note to the charged-particles page (closest: *Charges and Fields*, check).
