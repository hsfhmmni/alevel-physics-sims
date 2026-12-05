// Live line graph on its own canvas, with labelled axes and units.
// Values are given in SI; `unitScale` converts for display (e.g. 1e-6 → "×10⁶ m/s").

import { formatSI } from './format.js';
import { cssVar, font, whenFontsReady } from './theme.js';

/**
 * @param {HTMLCanvasElement} canvas
 * @param {object} o
 * @param {string} o.xLabel, o.xUnit, o.yLabel, o.yUnit
 * @param {number} [o.yMinZero=true] always include 0 on the y axis
 *   (so a constant value shows as a flat line, not as noise blown up to fill the axes)
 */
export function createGraph(canvas, o) {
  const ctx = canvas.getContext('2d');
  let pts = [];
  let W = 0, H = 0;

  function fit() {
    const dpr = window.devicePixelRatio || 1;
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const L = 72, R = 12, T = 14, B = 38;
    const line = cssVar('--line-strong'), muted = cssVar('--muted');
    const pw = W - L - R, ph = H - T - B;
    let xMax = pts.length ? pts.at(-1)[0] : 1;
    if (!(xMax > 0)) xMax = 1;
    let yMax = Math.max(...pts.map((p) => p[1]), 0);
    let yMin = o.yMinZero === false ? Math.min(...pts.map((p) => p[1])) : Math.min(0, ...pts.map((p) => p[1]));
    if (!(yMax > yMin)) { yMax = yMin + 1; }
    yMax += (yMax - yMin) * 0.15; // headroom
    const X = (x) => L + (x / xMax) * pw;
    const Y = (y) => T + ph - ((y - yMin) / (yMax - yMin)) * ph;

    ctx.strokeStyle = line; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, T + ph); ctx.lineTo(L + pw, T + ph); ctx.stroke();

    ctx.fillStyle = muted; ctx.font = font(400, 11, 'mono');
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText(formatSI(yMax, o.yUnit, 2), L - 4, T + 6);
    ctx.fillText(formatSI(yMin, o.yUnit, 2), L - 4, T + ph);
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.font = font(400, 12);
    ctx.fillText(`${o.xLabel} / ${o.xUnit}`, L + pw / 2, T + ph + 20);
    ctx.font = font(400, 11, 'mono');
    ctx.fillText(formatSI(xMax, o.xUnit, 2), L + pw - 20, T + ph + 4);
    ctx.save(); ctx.translate(12, T + ph / 2); ctx.rotate(-Math.PI / 2);
    ctx.font = font(400, 12); ctx.fillText(o.yLabel, 0, -6); ctx.restore();

    if (pts.length < 2) return;
    ctx.strokeStyle = o.color ?? cssVar('--ink'); ctx.lineWidth = 2; ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
    ctx.stroke();
  }

  new ResizeObserver(fit).observe(canvas);
  fit();
  whenFontsReady(draw);
  return {
    add(x, y) { pts.push([x, y]); if (pts.length > 4000) pts = pts.filter((_, i) => i % 2 === 0); },
    clear() { pts = []; draw(); },
    draw,
  };
}
