// Drawing only: takes the current scene and paints it. No physics here.
// All colours and fonts come from CSS variables (core/styles.css) via core/theme.js,
// so the canvas always matches the page. Meanings are listed in DESIGN.md section 2.
import { drawArrow } from '../../core/arrow.js';
import { formatSI } from '../../core/format.js';
import { cssVar, font } from '../../core/theme.js';

const C = () => ({
  canvas: cssVar('--canvas'), grid: cssVar('--grid'), muted: cssVar('--muted'), ink: cssVar('--ink'),
  warn: cssVar('--warn'), surface: cssVar('--surface'), line: cssVar('--line-strong'),
  v: cssVar('--phys-v'), E: cssVar('--phys-E'), B: cssVar('--phys-B'),
  plus: cssVar('--phys-plus'), minus: cssVar('--phys-minus'), path: cssVar('--phys-path'),
  tint: { E: cssVar('--tint-E'), B: cssVar('--tint-B'), EB: cssVar('--tint-EB') },
});

/**
 * @param {object} view  from createView()
 * @param {object} s     scene: {mode, geom, Ey, Bz, region, trail, state, forces, q, show, status, fieldText}
 */
export function drawScene(view, s) {
  const { ctx } = view;
  const k = C();
  const { geom } = s;
  ctx.fillStyle = k.canvas;
  ctx.fillRect(0, 0, view.width, view.height);

  // ---- measuring grid: 5 mm squares (it is to scale, so students can measure r) ----
  ctx.save();
  ctx.strokeStyle = k.grid; ctx.lineWidth = 1;
  ctx.beginPath();
  const step = 0.005;
  for (let x = Math.ceil(geom.xMin / step) * step; x <= geom.xMax; x += step) {
    const [px] = view.toPx(x, 0); ctx.moveTo(Math.round(px) + 0.5, 0); ctx.lineTo(Math.round(px) + 0.5, view.height);
  }
  for (let y = Math.ceil(geom.yMin / step) * step; y <= geom.yMax; y += step) {
    const [, py] = view.toPx(0, y); ctx.moveTo(0, Math.round(py) + 0.5); ctx.lineTo(view.width, Math.round(py) + 0.5);
  }
  ctx.stroke();
  ctx.restore();

  // ---- field region ----
  const [rx0, ry0] = view.toPx(s.region.xMin, geom.yMax);
  const [rx1, ry1] = view.toPx(s.region.xMax, geom.yMin);
  ctx.fillStyle = k.tint[s.mode];
  ctx.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);

  // ---- magnetic field symbols: · out of screen, × into screen ----
  if (s.Bz !== 0) {
    ctx.save();
    ctx.fillStyle = ctx.strokeStyle = k.B;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 1.5;
    const gap = 36;
    for (let px = rx0 + gap / 2; px < rx1; px += gap) {
      for (let py = ry0 + gap / 2; py < ry1; py += gap) {
        if (s.Bz > 0) { ctx.beginPath(); ctx.arc(px, py, 2.5, 0, 2 * Math.PI); ctx.fill(); }
        else {
          ctx.beginPath();
          ctx.moveTo(px - 4.5, py - 4.5); ctx.lineTo(px + 4.5, py + 4.5);
          ctx.moveTo(px + 4.5, py - 4.5); ctx.lineTo(px - 4.5, py + 4.5);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // ---- plates and electric field lines ----
  if (s.mode !== 'B') {
    const half = geom.plateGap / 2;
    const topSign = s.Ey > 0 ? '−' : s.Ey < 0 ? '+' : '';
    const botSign = s.Ey > 0 ? '+' : s.Ey < 0 ? '−' : '';
    if (s.Ey !== 0) {
      // Field lines from + plate to − plate (E points from + to −)
      ctx.save();
      ctx.globalAlpha = 0.55;
      const n = 6;
      for (let i = 1; i < n; i++) {
        const x = (geom.L * i) / n;
        const [px, py0] = view.toPx(x, -half);
        const [, py1] = view.toPx(x, half);
        const [sx, sy] = s.Ey > 0 ? [px, py0] : [px, py1];
        drawArrow(ctx, sx, sy, 0, Math.sign(s.Ey), py0 - py1 - 4, { color: k.E, width: 1.5 });
      }
      ctx.restore();
    }
    for (const [y, sign] of [[half, topSign], [-half, botSign]]) {
      const [a, b] = view.toPx(0, y);
      const [c] = view.toPx(geom.L, y);
      const col = sign === '+' ? k.plus : sign === '−' ? k.minus : k.muted;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.roundRect(a, b - (y > 0 ? 5 : 0), c - a, 5, 2); ctx.fill();
      ctx.font = font(500, 18);
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(sign, a - 8, b - (y > 0 ? 2 : -3));
    }
  }

  // ---- trail ----
  if (s.trail.length > 1) {
    ctx.save();
    ctx.strokeStyle = k.path; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
    ctx.beginPath();
    s.trail.forEach(([x, y], i) => { const [px, py] = view.toPx(x, y); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
    ctx.stroke();
    ctx.restore();
  }

  // ---- particle and arrows ----
  const [px, py] = view.toPx(s.state.x, s.state.y);
  const { show, forces } = s;
  if (show.v) drawArrow(ctx, px, py, s.state.vx, s.state.vy, 60, { color: k.v, label: 'v' });
  // Force arrows: the larger force is 60 px; the other is scaled in proportion,
  // so the student can compare F_E and F_B by eye.
  const fe = Math.hypot(forces.Fex, forces.Fey);
  const fb = Math.hypot(forces.Fbx, forces.Fby);
  const fmax = Math.max(fe, fb);
  if (show.F && fmax > 0) {
    drawArrow(ctx, px, py, forces.Fex, forces.Fey, (60 * fe) / fmax, { color: k.E, label: 'F', sub: 'E' });
    drawArrow(ctx, px, py, forces.Fbx, forces.Fby, (60 * fb) / fmax, { color: k.B, label: 'F', sub: 'B' });
  }
  const pc = s.q > 0 ? k.plus : s.q < 0 ? k.minus : k.muted;
  ctx.save();
  ctx.shadowColor = pc; ctx.shadowBlur = 14; // soft glow, like a trace on an oscilloscope
  ctx.fillStyle = pc;
  ctx.beginPath(); ctx.arc(px, py, 9, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();
  ctx.fillStyle = k.canvas; ctx.font = font(500, 15);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(s.q > 0 ? '+' : s.q < 0 ? '−' : '0', px, py + 0.5);

  // ---- scale bar, field label, status ----
  const bar = 0.01; // 10 mm
  const [bx, by] = [16, view.height - 16];
  ctx.strokeStyle = k.muted; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + view.lenPx(bar), by); ctx.stroke();
  ctx.fillStyle = k.muted; ctx.font = font(400, 12, 'mono');
  ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
  ctx.fillText(formatSI(bar, 'm'), bx, by - 5);
  if (s.fieldText) {
    ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    s.fieldText.forEach((t, i) => ctx.fillText(t, view.width - 16, 14 + i * 18));
  }
  if (s.status) {
    ctx.font = font(500, 13);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(s.status).width + 24;
    ctx.fillStyle = k.surface; ctx.strokeStyle = k.warn; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(16, 12, w, 28, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = k.warn;
    ctx.fillText(s.status, 28, 26);
  }
}
