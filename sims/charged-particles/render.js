// Drawing only: takes the current scene and paints it. No physics here.
import { drawArrow } from '../../core/arrow.js';
import { formatSI } from '../../core/format.js';

export const COLORS = {
  v: '#1565c0',      // velocity
  FE: '#e65100',     // electric force
  FB: '#2e7d32',     // magnetic force
  path: '#7b1fa2',
  plus: '#c62828',
  minus: '#1e88e5',
};

/**
 * @param {object} view  from createView()
 * @param {object} s     scene: {mode, geom, Ey, Bz, region, trail, state, forces, q, show, status}
 */
export function drawScene(view, s) {
  const { ctx } = view;
  view.clear();
  const { geom } = s;

  // ---- field region ----
  const [rx0, ry0] = view.toPx(s.region.xMin, geom.yMax);
  const [rx1, ry1] = view.toPx(s.region.xMax, geom.yMin);
  ctx.fillStyle = s.mode === 'E' ? '#fff8f0' : s.mode === 'B' ? '#f1f8f1' : '#f6f4fb';
  ctx.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);

  // ---- magnetic field symbols: · out of screen, × into screen ----
  if (s.Bz !== 0) {
    ctx.save();
    ctx.fillStyle = ctx.strokeStyle = '#7da67f';
    ctx.lineWidth = 1.5;
    const gap = 34;
    for (let px = rx0 + gap / 2; px < rx1; px += gap) {
      for (let py = ry0 + gap / 2; py < ry1; py += gap) {
        if (s.Bz > 0) { ctx.beginPath(); ctx.arc(px, py, 2.5, 0, 2 * Math.PI); ctx.fill(); }
        else {
          ctx.beginPath();
          ctx.moveTo(px - 4, py - 4); ctx.lineTo(px + 4, py + 4);
          ctx.moveTo(px + 4, py - 4); ctx.lineTo(px - 4, py + 4);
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
    for (const [y, sign] of [[half, topSign], [-half, botSign]]) {
      const [a, b] = view.toPx(0, y);
      const [c] = view.toPx(geom.L, y);
      ctx.fillStyle = sign === '+' ? COLORS.plus : sign === '−' ? COLORS.minus : '#888';
      ctx.fillRect(a, b - (y > 0 ? 6 : 0), c - a, 6);
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(sign, a - 6, b);
    }
    if (s.Ey !== 0) {
      // Field lines from + plate to − plate (E points from + to −)
      ctx.save();
      ctx.globalAlpha = 0.45;
      const n = 6;
      for (let i = 1; i < n; i++) {
        const x = (geom.L * i) / n;
        const [px, py0] = view.toPx(x, -half);
        const [, py1] = view.toPx(x, half);
        const len = py0 - py1;
        const [sx, sy] = s.Ey > 0 ? [px, py0] : [px, py1];
        drawArrow(ctx, sx, sy, 0, Math.sign(s.Ey), len, { color: COLORS.FE, width: 1.2 });
      }
      ctx.restore();
    }
  }

  // ---- trail ----
  if (s.trail.length > 1) {
    ctx.save();
    ctx.strokeStyle = COLORS.path; ctx.lineWidth = 2;
    ctx.beginPath();
    s.trail.forEach(([x, y], i) => { const [px, py] = view.toPx(x, y); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
    ctx.stroke();
    ctx.restore();
  }

  // ---- particle and arrows ----
  const [px, py] = view.toPx(s.state.x, s.state.y);
  const { show, forces } = s;
  if (show.v) drawArrow(ctx, px, py, s.state.vx, s.state.vy, 55, { color: COLORS.v, label: 'v' });
  // Force arrows: the larger force is 55 px; the other is scaled in proportion,
  // so the student can compare F_E and F_B by eye.
  const fe = Math.hypot(forces.Fex, forces.Fey);
  const fb = Math.hypot(forces.Fbx, forces.Fby);
  const fmax = Math.max(fe, fb);
  if (show.F && fmax > 0) {
    drawArrow(ctx, px, py, forces.Fex, forces.Fey, (55 * fe) / fmax, { color: COLORS.FE, label: 'F_E' });
    drawArrow(ctx, px, py, forces.Fbx, forces.Fby, (55 * fb) / fmax, { color: COLORS.FB, label: 'F_B' });
  }
  ctx.fillStyle = s.q > 0 ? COLORS.plus : s.q < 0 ? COLORS.minus : '#666';
  ctx.beginPath(); ctx.arc(px, py, 8, 0, 2 * Math.PI); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(s.q > 0 ? '+' : s.q < 0 ? '−' : '0', px, py + 0.5);

  // ---- scale bar and status ----
  const bar = 0.01; // 1 cm
  const [bx, by] = [12, view.height - 14];
  ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + view.lenPx(bar), by); ctx.stroke();
  ctx.fillStyle = '#333'; ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
  ctx.fillText(formatSI(bar, 'm'), bx, by - 3);
  if (s.status) {
    ctx.textAlign = 'right'; ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillStyle = '#b23c17';
    ctx.fillText(s.status, view.width - 10, 22);
  }
}
