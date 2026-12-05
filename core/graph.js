// Live line graph on its own canvas, with labelled axes and units.
// Values are given in SI; `unitScale` converts for display (e.g. 1e-6 → "×10⁶ m/s").

import { formatSI } from './format.js';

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
    const L = 64, R = 12, T = 12, B = 36;
    const pw = W - L - R, ph = H - T - B;
    let xMax = pts.length ? pts.at(-1)[0] : 1;
    if (!(xMax > 0)) xMax = 1;
    let yMax = Math.max(...pts.map((p) => p[1]), 0);
    let yMin = o.yMinZero === false ? Math.min(...pts.map((p) => p[1])) : Math.min(0, ...pts.map((p) => p[1]));
    if (!(yMax > yMin)) { yMax = yMin + 1; }
    yMax += (yMax - yMin) * 0.15; // headroom
    const X = (x) => L + (x / xMax) * pw;
    const Y = (y) => T + ph - ((y - yMin) / (yMax - yMin)) * ph;

    ctx.strokeStyle = '#888'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, T + ph); ctx.lineTo(L + pw, T + ph); ctx.stroke();

    ctx.fillStyle = '#444'; ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText(formatSI(yMax, o.yUnit, 2), L - 4, T + 6);
    ctx.fillText(formatSI(yMin, o.yUnit, 2), L - 4, T + ph);
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(`${o.xLabel} / ${o.xUnit}`, L + pw / 2, T + ph + 18);
    ctx.fillText(formatSI(xMax, o.xUnit, 2), L + pw - 20, T + ph + 4);
    ctx.save(); ctx.translate(12, T + ph / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillText(o.yLabel, 0, -6); ctx.restore();

    if (pts.length < 2) return;
    ctx.strokeStyle = o.color ?? '#1565c0'; ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
    ctx.stroke();
  }

  new ResizeObserver(fit).observe(canvas);
  fit();
  return {
    add(x, y) { pts.push([x, y]); if (pts.length > 4000) pts = pts.filter((_, i) => i % 2 === 0); },
    clear() { pts = []; draw(); },
    draw,
  };
}
