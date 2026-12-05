// Tests: compare the RK4 simulation with known analytic results.
// Run with:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PARTICLES, simulate, rk4Step, speed, kineticEnergy,
  plateDeflection, cyclotronRadius, cyclotronPeriod, selectorSpeed, exactEB,
} from '../sims/charged-particles/physics.js';

const { electron, proton, alpha } = PARTICLES;

function assertRel(actual, expected, tol, label) {
  const rel = Math.abs(actual - expected) / Math.abs(expected);
  assert.ok(rel <= tol, `${label}: got ${actual}, expected ${expected}, relative error ${rel.toExponential(2)} > ${tol}`);
}

// ---------- E field only (topic 18) ----------
const L = 0.05;        // plate length 5 cm
const v0 = 3e7;        // m/s (0.1c)
const Ey = 2e4;        // V/m
const N = 1000;
const start = { x: 0, y: 0, vx: v0, vy: 0 };

test('1. parabolic deflection at plate exit: y = qEL²/(2mv0²), rel tol 1e-9', () => {
  const p = { ...electron, Ey };
  const end = simulate(start, p, L / v0 / N, N).at(-1);
  assertRel(end.x, L, 1e-12, 'exit x');
  assertRel(end.y, plateDeflection(electron.q, electron.m, Ey, L, v0), 1e-9, 'deflection');
  assert.ok(end.y < 0, 'electron in upward E should deflect downward');
});

test('2. horizontal velocity unchanged in vertical E field, rel tol 1e-12', () => {
  const end = simulate(start, { ...proton, Ey }, L / v0 / N, N).at(-1);
  assertRel(end.vx, v0, 1e-12, 'vx');
});

test('3. work–energy in E field: ΔEk = qEΔy, rel tol 1e-9', () => {
  const p = { ...electron, Ey };
  const end = simulate(start, p, L / v0 / N, N).at(-1);
  const dEk = kineticEnergy(end, p.m) - kineticEnergy(start, p.m);
  assertRel(dEk, p.q * Ey * end.y, 1e-9, 'ΔEk');
});

// ---------- B field only (topic 20) ----------
const Bz = 5e-3; // 5 mT, out of screen

function orbit(particle, v, stepsPerOrbit = 1000, orbits = 1) {
  const p = { ...particle, Bz };
  const T = cyclotronPeriod(p.m, p.q, Bz);
  return { p, T, path: simulate({ x: 0, y: 0, vx: v, vy: 0 }, p, T / stepsPerOrbit, stepsPerOrbit * orbits) };
}

test('4. radius of circle: r = mv/(|q|B), rel tol 1e-4', () => {
  const v = 2e6;
  const { p, path } = orbit(proton, v);
  const pts = path.slice(0, -1); // one full orbit, evenly sampled
  const cx = pts.reduce((a, s) => a + s.x, 0) / pts.length;
  const cy = pts.reduce((a, s) => a + s.y, 0) / pts.length;
  const rMean = pts.reduce((a, s) => a + Math.hypot(s.x - cx, s.y - cy), 0) / pts.length;
  assertRel(rMean, cyclotronRadius(p.m, v, p.q, Bz), 1e-4, 'radius');
});

function measuredPeriod(path) {
  // time between first two upward zero-crossings of vx (linear interpolation)
  const times = [];
  for (let i = 1; i < path.length && times.length < 2; i++) {
    const a = path[i - 1], b = path[i];
    if (a.vx < 0 && b.vx >= 0) times.push(a.t + (b.t - a.t) * (-a.vx) / (b.vx - a.vx));
  }
  return times[1] - times[0];
}

test('5. period T = 2πm/(|q|B), same at two speeds, rel tol 1e-4', () => {
  for (const v of [1e6, 4e6]) {
    const { T, path } = orbit(proton, v, 1000, 3);
    assertRel(measuredPeriod(path), T, 1e-4, `period at v=${v}`);
  }
});

test('6. speed conserved in B field over 10 orbits (magnetic force does no work), drift < 1e-6', () => {
  const v = 3e6;
  const { path } = orbit(alpha, v, 1000, 10);
  const maxDrift = Math.max(...path.map((s) => Math.abs(speed(s) - v) / v));
  assert.ok(maxDrift < 1e-6, `max relative speed drift ${maxDrift.toExponential(2)}`);
});

test('7. direction: +q moving +x with B out of screen curves clockwise (down); electron curves up', () => {
  const pPath = orbit(proton, 1e6, 1000).path;
  const ePath = orbit(electron, 1e6, 1000).path;
  assert.ok(pPath[10].y < 0, 'proton should curve towards −y');
  assert.ok(ePath[10].y > 0, 'electron should curve towards +y');
});

// ---------- Crossed fields: velocity selector (topic 20) ----------
const Esel = 1e4;   // V/m, +y
const Bsel = 2e-3;  // T, out of screen
const vSel = selectorSpeed(Esel, Bsel); // 5e6 m/s

test('8. velocity selector: v = E/B undeflected for electron, proton, alpha (|y| < 1e-9 m)', () => {
  for (const part of [electron, proton, alpha]) {
    const p = { ...part, Ey: Esel, Bz: Bsel };
    const end = simulate({ x: 0, y: 0, vx: vSel, vy: 0 }, p, L / vSel / N, N).at(-1);
    assert.ok(Math.abs(end.y) < 1e-9, `${part.name}: y = ${end.y}`);
  }
});

test('9. selector: faster than E/B deflects the magnetic-force way, slower the electric-force way', () => {
  // proton: electric force +y (along E); magnetic force q v×B = −y
  const p = { ...proton, Ey: Esel, Bz: Bsel };
  const fast = simulate({ x: 0, y: 0, vx: 1.2 * vSel, vy: 0 }, p, 1e-11, 1000).at(-1);
  const slow = simulate({ x: 0, y: 0, vx: 0.8 * vSel, vy: 0 }, p, 1e-11, 1000).at(-1);
  assert.ok(fast.y < 0, 'fast proton should deflect towards −y');
  assert.ok(slow.y > 0, 'slow proton should deflect towards +y');
});

test('10. crossed fields match exact cycloid solution, rel tol 1e-6', () => {
  const p = { ...proton, Ey: Esel, Bz: Bsel };
  const s0 = { x: 0, y: 0, vx: 0.3 * vSel, vy: 0 };
  const T = cyclotronPeriod(p.m, p.q, Bsel);
  const n = 2000; // 2 orbits at 1000 steps each
  const end = simulate(s0, p, (2 * T) / n, n).at(-1);
  const ex = exactEB(s0, p, 2 * T);
  const scale = cyclotronRadius(p.m, vSel, p.q, Bsel); // length scale of the motion
  const err = Math.hypot(end.x - ex.x, end.y - ex.y) / scale;
  assert.ok(err < 1e-6, `position error / r = ${err.toExponential(2)}`);
});

test('11. RK4 convergence: halving dt cuts the error by ~16 (ratio 12–20)', () => {
  const p = { ...proton, Ey: Esel, Bz: Bsel };
  const s0 = { x: 0, y: 0, vx: 0.3 * vSel, vy: 0 };
  const T = cyclotronPeriod(p.m, p.q, Bsel);
  const ex = exactEB(s0, p, T);
  const errFor = (n) => {
    const e = simulate(s0, p, T / n, n).at(-1);
    return Math.hypot(e.x - ex.x, e.y - ex.y);
  };
  const ratio = errFor(50) / errFor(100);
  assert.ok(ratio > 12 && ratio < 20, `error ratio ${ratio.toFixed(2)}`);
});

test('12. edge cases: zero B, zero E, zero charge → straight line, no NaN', () => {
  for (const p of [{ ...proton }, { ...proton, Ey: 0, Bz: 0 }, { ...proton, q: 0, Ey: Esel, Bz: Bsel }]) {
    let s = { x: 0, y: 0, vx: 1e6, vy: 0, t: 0 };
    for (let i = 0; i < 100; i++) s = rk4Step(s, p, 1e-9);
    assert.ok(Object.values(s).every(Number.isFinite), 'no NaN/Infinity');
    assert.equal(s.y, 0);
    assertRel(s.x, 1e6 * 1e-7, 1e-12, 'x');
  }
});
