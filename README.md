# A Level Physics Simulations

Interactive browser simulations for Cambridge International A Level Physics (9702, 2025–2027 syllabus).
Plain HTML, CSS and JavaScript: no frameworks, no build step, no dependencies.

| Simulation | Syllabus topics |
|---|---|
| [Charged particles in electric and magnetic fields](sims/charged-particles/) | 18 (electric fields), 20 (magnetic fields) |

## Folder layout

```
index.html                 home page listing the simulations
core/                      shared building blocks (loop, sliders, graph, arrows, Predict-Observe-Explain panel)
sims/<name>/physics.js     pure physics: no screen code, tested in Node
sims/<name>/content.js     Predict / Observe / Explain wording (teachers can edit this)
sims/<name>/render.js      drawing
sims/<name>/main.js        connects controls, physics and drawing
tests/                     checks the simulations against textbook formulas
```

## Run the tests

Needs [Node.js](https://nodejs.org) version 20 or newer. From the project folder:

```
node --test
```

## Run it locally

Browsers refuse to load JavaScript modules from a file opened by double-clicking
(a `file://` address), for security reasons. So the files must be served by a small local web server.

With Python (already installed on most computers):

```
python -m http.server 8000
```

Then open <http://localhost:8000> in a browser. Press Ctrl+C in the terminal to stop the server.

To try it on a phone on the same Wi-Fi, open `http://<your-computer's-IP-address>:8000`
(find the address with `ipconfig` on Windows).

## Publish on GitHub Pages

GitHub Pages serves the repository's files as a website, for free, on **public** repositories.

1. On GitHub, open the repository → **Settings** → **General** → scroll to **Danger Zone** →
   **Change visibility** → **Public**.
2. **Settings** → **Pages** → under **Build and deployment**, set **Source** to *Deploy from a branch*,
   **Branch** to `main` and folder `/ (root)` → **Save**.
3. After a minute or two the site is live at `https://<your-username>.github.io/<repository-name>/`.

Every later `git push` to `main` updates the site automatically.
The empty `.nojekyll` file tells GitHub Pages to serve the files exactly as they are.

## Licence and credits

Original code; not derived from PhET. Not affiliated with or endorsed by Cambridge International.
