# A-Level Physics Simulations — Project Rules

## Purpose
Interactive browser simulations for Cambridge International A Level Physics (9702, 2025–2027 syllabus).
First users: students and teachers at a Malaysian pre-university college.
Every syllabus topic is planned (see ROADMAP.md), including ones PhET already covers, so the two can be
compared; topics PhET does not cover get the most care. **AS topics (1–11) come first.**

## Who you are working with
I am a pre-university student, not a professional developer. Explain technical decisions in plain language,
define every acronym before using it, and tell me WHY you chose an approach, not just what you did.

## Workflow (most important)
- Work **one topic simulation at a time**, in the order in ROADMAP.md.
- For each topic: propose a detailed plan first and **wait for my approval** before writing code.
- Build order: physics module → tests (run them, show results) → page → **preview for my review**.
  Show me a preview in the Browser pane (all modes of the simulation, run once, plus the home page)
  and wait for my review before committing.
- Make small commits with clear messages. Commits are authored by me only (no co-author lines).
- After a topic is approved and pushed, update the status table in ROADMAP.md.

## Tech constraints
- Plain HTML, CSS and JavaScript (ES modules). No frameworks, no build step, no npm dependencies for the site.
- Must run as a static site on GitHub Pages, on a school laptop and on a phone browser.
- Rendering with HTML canvas.
- Tests use Node's built-in test runner (`node --test`), no extra packages.
- Local preview: `python -m http.server 8000`, then http://localhost:8000.

## Architecture rules
- Physics and rendering are SEPARATE. Every simulation has a pure physics module
  (`/sims/<name>/physics.js`: no DOM, no canvas, only numbers in, numbers out) so it can be tested in Node.
- Shared UI lives in `/core/`: sliders with units, toggles, play/pause/step/reset, live graphs, vector arrows,
  the Predict/Observe/Explain panel, theme helpers. Reuse these; do not rebuild controls per simulation.
  Add to `/core/` when a new simulation needs something reusable.
- Use SI units internally. Show units on every displayed quantity.
- Use a stable numerical method (velocity Verlet or 4th-order Runge–Kutta, RK4), never plain Euler,
  unless an exact analytic solution is used instead. Use a fixed physics time step, separate from the frame rate.
- Randomness (e.g. measurement spread, reaction time, radioactive decay) uses a seeded generator so tests are repeatable.

## Design rules
- Follow **DESIGN.md** (direction "Instrument": dark, IBM Plex, colour only for physics meaning).
- Never hard-code a colour or font in JavaScript: read tokens with `cssVar()` / `font()` from `core/theme.js`.
- Add any new physics meaning to the colour table in DESIGN.md before using it.
- Check every page at 1440, 1024, 768, 390 and 320 px: no sideways scroll, touch targets ≥ 44 px,
  keyboard focus visible, status announced to screen readers.

## Correctness rules
- Every simulation must have tests in `/tests/` that compare simulation output with the known analytic result
  (e.g. orbit radius r = mv/(Bq), period T = 2π√(m/k)) within a stated tolerance, plus a conservation check
  where relevant (energy, momentum).
- A simulation is NOT done until `node --test` passes. Never weaken a test to make it pass; report the failure to me.
- Comment each physics equation with its name and the 9702 syllabus topic it supports
  (sub-section numbers must be checked against the syllabus — mark them if unverified).
- If you are unsure about a physics detail or a Cambridge convention, say so explicitly instead of guessing.

## Teaching design
- Each simulation has Predict → Observe → Explain:
  - **Predict is optional** and never locks Play. Choosing an answer gives instant feedback
    (✓/✗, the correct answer, and an explanation of the misconception).
  - Observe says what to watch.
  - Explain asks a question with a "Show model answer" button; students do not type.
- Each simulation targets at least one named common misconception.
- Each simulation page has a "Compare with PhET" note linking to the closest PhET simulation (link only).
- Do not copy Cambridge past-paper questions; write original exam-style questions.
- Do not copy PhET code (it is GPL-licensed).
