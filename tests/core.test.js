// Tests for the pure (non-browser) parts of /core/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStepper } from '../core/loop.js';
import { formatSI } from '../core/format.js';

test('stepper: same number of physics steps whatever the frame rate', () => {
  const count = (fps) => {
    let n = 0;
    const s = createStepper({ dt: 1e-3, timeScale: 1, step: () => { n++; } });
    for (let i = 0; i < fps * 2; i++) s.advance(1 / fps); // 2 real seconds
    return n;
  };
  // 2 s / 1 ms = 2000 steps; allow ±1 for floating-point leftovers in the accumulator
  for (const fps of [30, 60, 120, 144]) assert.ok(Math.abs(count(fps) - 2000) <= 1, `fps ${fps}: ${count(fps)}`);
});

test('stepper: time scale gives slow motion', () => {
  let n = 0;
  const s = createStepper({ dt: 1e-9, timeScale: 1e-6, step: () => { n++; } });
  s.advance(1); // 1 real second = 1 µs simulated = 1000 steps
  assert.ok(Math.abs(n - 1000) <= 1);
});

test('stepper: caps steps per frame after a long pause', () => {
  let n = 0;
  const s = createStepper({ dt: 1e-3, timeScale: 1, step: () => { n++; }, maxStepsPerFrame: 50 });
  assert.equal(s.advance(10), 50);
  assert.equal(s.advance(0), 0, 'backlog dropped');
});

test('formatSI: prefixes and scientific notation', () => {
  assert.equal(formatSI(0.0021, 'T'), '2.1 mT');
  assert.equal(formatSI(5e-9, 's'), '5 ns');
  assert.equal(formatSI(0.025, 'm'), '25 mm');
  assert.equal(formatSI(3e6, 'm/s'), '3 × 10⁶ m/s');
  assert.equal(formatSI(-1.6e-19, 'C'), '-1.6 × 10⁻¹⁹ C');
  assert.equal(formatSI(0, 'T'), '0 T');
});

test('formatSIHtml: exponent in <sup>, true minus sign, unit in <small>', async () => {
  const { formatSIHtml } = await import('../core/format.js');
  assert.equal(formatSIHtml(3e6, 'm/s'), '3 × 10<sup>6</sup><small>m/s</small>');
  assert.equal(formatSIHtml(-1.6e-19, 'C'), '−1.6 × 10<sup>−19</sup><small>C</small>');
  assert.equal(formatSIHtml(0.0021, 'T'), '2.1<small>mT</small>');
});
