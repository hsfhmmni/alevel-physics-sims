// Connects controls, physics and drawing for the charged-particles simulation.
import {
  PARTICLES, E_CHARGE, rk4Step, lorentz, speed, kineticEnergy,
  cyclotronRadius, cyclotronPeriod, selectorSpeed,
} from './physics.js';
import { drawScene } from './render.js';
import { CONTENT } from './content.js';
import { createStepper, createLoop } from '../../core/loop.js';
import { createView } from '../../core/view.js';
import { createGraph } from '../../core/graph.js';
import { createSlider } from '../../core/slider.js';
import { createToggle } from '../../core/toggle.js';
import { createControls } from '../../core/controls.js';
import { createPEO } from '../../core/peo.js';
import { formatSI, formatSIHtml } from '../../core/format.js';
import { whenFontsReady } from '../../core/theme.js';

// ---------- geometry (metres) ----------
const GEOM = {
  L: 0.06,          // plate length
  plateGap: 0.04,   // plate separation d
  xMin: -0.012, xMax: 0.1, yMin: -0.045, yMax: 0.045,
};
const START_X = -0.01;
const REAL_SECONDS_TO_CROSS = 4; // slow motion: crossing the screen takes ~4 s

// Starting values for each particle, chosen so the path fits on screen (r ≈ 2 cm,
// deflection ≈ 1 cm). Real particles in real labs use very different values.
const PRESETS = {
  electron: { v: 3e6, E: 300, B: 1e-3 },
  proton: { v: 1e6, E: 6e4, B: 0.5 },
  alpha: { v: 1e6, E: 6e4, B: 1 },
  custom: { v: 1e6, E: 6e4, B: 0.5 },
};

// ---------- settings (SI) ----------
const set = {
  mode: 'E', particle: 'electron', customM: PARTICLES.proton.m, customSign: 1,
  v: 3e6, E: 300, Edir: 1, B: 1e-3, Bdir: 1,
  show: { v: true, F: true },
};

// ---------- run state ----------
let state, trail, status, lastGraphT, exitDeflection;

function particle() {
  if (set.particle === 'custom') return { q: set.customSign * E_CHARGE, m: set.customM };
  return PARTICLES[set.particle];
}

function params() {
  const { q, m } = particle();
  const region = set.mode === 'B' ? { xMin: 0, xMax: GEOM.xMax } : { xMin: 0, xMax: GEOM.L };
  return {
    q, m, region,
    Ey: set.mode === 'B' ? 0 : set.Edir * set.E,
    Bz: set.mode === 'E' ? 0 : set.Bdir * set.B,
  };
}

// Physics time step: small compared with both the transit time and the orbit period.
function chooseDt(p) {
  let dt = GEOM.L / set.v / 600;
  if (p.Bz !== 0) dt = Math.min(dt, cyclotronPeriod(p.m, p.q, p.Bz) / 300);
  return dt;
}
const totalTime = () => (GEOM.xMax - GEOM.xMin) / set.v; // time to cross the screen

// ---------- page elements ----------
const $ = (id) => document.getElementById(id);
const view = createView($('stage'), GEOM, () => draw());
const graph = createGraph($('graph'), { xLabel: 't', xUnit: 's', yLabel: 'speed', yUnit: 'm/s' });

const stepper = createStepper({
  dt: 1e-9, timeScale: 1, maxStepsPerFrame: 5000,
  step(dt) {
    if (status) return;
    const p = params();
    const prev = state;
    state = rk4Step(state, p, dt);
    // record exit deflection when crossing the end of the plates
    if (set.mode !== 'B' && prev.x < GEOM.L && state.x >= GEOM.L) {
      exitDeflection = prev.y + (state.y - prev.y) * (GEOM.L - prev.x) / (state.x - prev.x);
    }
    const last = trail.at(-1);
    if (Math.hypot(state.x - last[0], state.y - last[1]) > 1e-4) trail.push([state.x, state.y]);
    if (state.t - lastGraphT >= totalTime() / 400) { graph.add(state.t, speed(state)); lastGraphT = state.t; }
    // stop conditions
    const inPlates = set.mode !== 'B' && state.x >= 0 && state.x <= GEOM.L;
    if (inPlates && Math.abs(state.y) >= GEOM.plateGap / 2) status = 'Hit a plate';
    else if (state.x < GEOM.xMin || state.x > GEOM.xMax || state.y < GEOM.yMin || state.y > GEOM.yMax) {
      status = 'Left the screen';
    }
    if (status) { trail.push([state.x, state.y]); graph.add(state.t, speed(state)); }
  },
});
const loop = createLoop({ stepper, draw: () => { draw(); if (status && loop.running) { loop.pause(); controls.refresh(); } } });
const controls = createControls($('transport'), loop, reset);

function reset() {
  const p = params();
  stepper.dt = chooseDt(p);
  stepper.timeScale = totalTime() / REAL_SECONDS_TO_CROSS;
  stepper.reset();
  // In the magnetic field, start off-centre so the circle sits in the middle of the
  // screen: the centre is r away from the start, on the side the force points.
  let y0 = 0;
  if (set.mode === 'B' && p.q !== 0) {
    const r = cyclotronRadius(p.m, set.v, p.q, set.B);
    const curveSign = Math.sign(-p.q * p.Bz); // sign of F_B,y at the start (F = q v × B)
    y0 = -curveSign * Math.min(r, GEOM.yMax * 0.9);
  }
  state = { x: START_X, y: y0, vx: set.v, vy: 0, t: 0 };
  trail = [[state.x, state.y]];
  status = '';
  exitDeflection = null;
  lastGraphT = 0;
  graph.clear();
  graph.add(0, set.v);
  draw();
}

// ---------- controls ----------
const side = $('controls');
const peo = createPEO($('peo'), CONTENT.E, controls);

createToggle($('mode'), {
  label: 'Field', value: set.mode, variant: 'seg',
  options: [{ value: 'E', text: 'Electric' }, { value: 'B', text: 'Magnetic' }, { value: 'EB', text: 'Velocity selector' }],
  onChange: setMode,
});

const particleToggle = createToggle(side, {
  label: 'Particle', value: set.particle,
  options: [
    { value: 'electron', text: 'Electron' }, { value: 'proton', text: 'Proton' },
    { value: 'alpha', text: 'Alpha' }, { value: 'custom', text: 'Custom' },
  ],
  onChange: (k) => {
    set.particle = k;
    $('custom').hidden = k !== 'custom';
    // In the selector we keep v, E and B fixed so students can test that any particle passes.
    if (set.mode !== 'EB') applyPreset();
    reset();
  },
});
const customBox = $('custom');
createSlider(customBox, {
  label: 'Mass m', unit: 'kg', min: 1e-30, max: 1e-25, value: set.customM, log: true,
  onChange: (v) => { set.customM = v; reset(); },
});
createToggle(customBox, {
  label: 'Charge q', value: 1,
  options: [{ value: 1, text: '+e (positive)' }, { value: -1, text: '−e (negative)' }],
  onChange: (s) => { set.customSign = s; reset(); },
});
side.appendChild(customBox);

const vSlider = createSlider(side, {
  label: 'Entry speed v', unit: 'm/s', min: 1e5, max: 3e7, value: set.v, log: true,
  onChange: (v) => { set.v = v; reset(); },
});
const eSlider = createSlider(side, {
  label: 'Electric field E', unit: 'V/m', min: 10, max: 1e6, value: set.E, log: true,
  onChange: (v) => { set.E = v; reset(); },
});
const eDir = createToggle(side, {
  label: 'E direction', value: 1,
  options: [{ value: 1, text: '↑ Up (lower plate +)' }, { value: -1, text: '↓ Down (upper plate +)' }],
  onChange: (d) => { set.Edir = d; reset(); },
});
const bSlider = createSlider(side, {
  label: 'Magnetic flux density B', unit: 'T', min: 1e-4, max: 1, value: set.B, log: true,
  onChange: (v) => { set.B = v; reset(); },
});
const bDir = createToggle(side, {
  label: 'B direction', value: 1,
  options: [{ value: 1, text: '· Out of screen' }, { value: -1, text: '× Into screen' }],
  onChange: (d) => { set.Bdir = d; reset(); },
});
const balanceBtn = document.createElement('button');
balanceBtn.type = 'button';
balanceBtn.className = 'btn';
balanceBtn.textContent = 'Set E so that v = E/B';
balanceBtn.addEventListener('click', () => { set.E = set.v * set.B; eSlider.set(set.E); reset(); });
const balanceWrap = document.createElement('div');
balanceWrap.className = 'ctl action';
balanceWrap.appendChild(balanceBtn);
side.appendChild(balanceWrap);

for (const [key, text] of [['v', 'Show velocity arrow'], ['F', 'Show force arrows']]) {
  const lab = document.createElement('label');
  lab.className = 'ctl check';
  const cb = document.createElement('input');
  cb.type = 'checkbox'; cb.checked = set.show[key];
  cb.addEventListener('change', () => { set.show[key] = cb.checked; draw(); });
  lab.append(cb, ' ', text);
  side.appendChild(lab);
}

function applyPreset() {
  const pr = PRESETS[set.particle];
  set.v = pr.v; set.E = pr.E; set.B = pr.B;
  vSlider.set(set.v); eSlider.set(set.E); bSlider.set(set.B);
}

function setMode(mode) {
  set.mode = mode;
  const c = CONTENT[mode];
  $('mode-title').textContent = c.title;
  set.particle = c.setup.particle;
  particleToggle.set(set.particle);
  $('custom').hidden = true;
  applyPreset();
  if (c.setup.Edir) { set.Edir = c.setup.Edir; eDir.set(set.Edir); }
  if (c.setup.Bdir) { set.Bdir = c.setup.Bdir; bDir.set(set.Bdir); }
  if (c.setup.balance) { set.E = set.v * set.B; eSlider.set(set.E); }
  // Show only the controls that matter in this mode.
  const showE = mode !== 'B', showB = mode !== 'E';
  for (const c2 of [eSlider, eDir]) c2.el.hidden = !showE;
  for (const c2 of [bSlider, bDir]) c2.el.hidden = !showB;
  balanceWrap.hidden = mode !== 'EB';
  document.querySelectorAll('.legend [data-show]').forEach((li) => {
    li.hidden = li.dataset.show === 'E' ? !showE : !showB;
  });
  peo.setContent(c);
  reset();
}

// ---------- readouts ----------
function readouts() {
  const p = params();
  const rows = [
    ['Time t', formatSIHtml(state.t, 's')],
    ['Speed v', formatSIHtml(speed(state), 'm/s')],
    ['Kinetic energy E<sub>k</sub>', formatSIHtml(kineticEnergy(state, p.m), 'J')],
    ['Charge q', formatSIHtml(p.q, 'C')],
    ['Mass m', formatSIHtml(p.m, 'kg')],
  ];
  const f = lorentz(state, p);
  if (set.mode !== 'B') {
    rows.push(['Plate p.d. V = Ed', formatSIHtml(set.E * GEOM.plateGap, 'V')]);
    rows.push(['Electric force F<sub>E</sub>', formatSIHtml(Math.hypot(f.Fex, f.Fey), 'N')]);
    rows.push(['Deflection at plate exit', exitDeflection === null ? '—' : formatSIHtml(exitDeflection, 'm')]);
  }
  if (set.mode !== 'E') {
    rows.push(['Magnetic force F<sub>B</sub>', formatSIHtml(Math.hypot(f.Fbx, f.Fby), 'N')]);
    rows.push(['Radius r = mv/Bq', formatSIHtml(cyclotronRadius(p.m, set.v, p.q, set.B), 'm')]);
    rows.push(['Period T = 2πm/Bq', formatSIHtml(cyclotronPeriod(p.m, p.q, set.B), 's')]);
  }
  if (set.mode === 'EB') rows.push(['Selected speed E/B', formatSIHtml(selectorSpeed(set.E, set.B), 'm/s')]);
  // Labels are fixed strings written in this file; values come from formatSIHtml (numbers only).
  $('readout').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  $('timescale').textContent = `Slow motion · 1 s on screen = ${formatSI(stepper.timeScale, 's')}`;
}

function draw() {
  if (!state) return;
  const p = params();
  drawScene(view, {
    mode: set.mode, geom: GEOM, region: p.region, Ey: p.Ey, Bz: p.Bz,
    trail, state, forces: lorentz(state, p), q: p.q, show: set.show, status,
    fieldText: [
      ...(p.Ey ? [`E = ${formatSI(set.E, 'V/m')} ${set.Edir > 0 ? 'up' : 'down'}`] : []),
      ...(p.Bz ? [`B = ${formatSI(set.B, 'T')} ${set.Bdir > 0 ? 'out of screen' : 'into screen'}`] : []),
    ],
  });
  graph.draw();
  readouts();
  // Screen readers can't see the canvas, so announce status changes in text.
  const live = $('live-status');
  const msg = status ? `${status}. Deflection and measurements are listed below.` : '';
  if (live.textContent !== msg) live.textContent = msg;
}

setMode('E');
whenFontsReady(draw);
