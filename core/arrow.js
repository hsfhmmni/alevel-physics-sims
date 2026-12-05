// Draws a vector arrow on a canvas, in pixel coordinates.
// Vectors in physics have wildly different sizes (forces ~1e-15 N, speeds ~1e6 m/s),
// so the caller chooses a pixel length; this module only draws.
import { cssVar, font } from './theme.js';

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x0,y0   tail, pixels
 * @param {number} dx,dy   direction in PHYSICS orientation (y up); only the direction is used
 * @param {number} lengthPx arrow length in pixels (0 = draw nothing)
 * @param {object} [o] {color, width, label, sub}  sub = subscript drawn after label
 */
export function drawArrow(ctx, x0, y0, dx, dy, lengthPx, o = {}) {
  const mag = Math.hypot(dx, dy);
  if (!(mag > 0) || !(lengthPx > 0.5)) return;
  const ux = dx / mag;
  const uy = -dy / mag; // flip y: canvas y points down
  const x1 = x0 + ux * lengthPx;
  const y1 = y0 + uy * lengthPx;
  const head = Math.min(11, lengthPx * 0.4);
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = o.color ?? cssVar('--ink');
  ctx.lineWidth = o.width ?? 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1 - ux * head * 0.8, y1 - uy * head * 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - ux * head - uy * head * 0.5, y1 - uy * head + ux * head * 0.5);
  ctx.lineTo(x1 - ux * head + uy * head * 0.5, y1 - uy * head - ux * head * 0.5);
  ctx.closePath();
  ctx.fill();
  if (o.label) {
    // Label just beyond the tip: "F" with optional subscript "E" → F_E drawn properly.
    const lx = x1 + ux * 15;
    const ly = y1 + uy * 15;
    const main = font(500, 16, 'sans', 'italic');
    const sub = font(500, 11);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = main;
    const mainW = ctx.measureText(o.label).width;
    ctx.font = sub;
    const subW = o.sub ? ctx.measureText(o.sub).width + 1 : 0;
    const left = lx - (mainW + subW) / 2;
    // halo in the canvas colour keeps labels readable over field symbols and paths
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = o.halo ?? cssVar('--canvas');
    ctx.font = main;
    ctx.strokeText(o.label, left, ly);
    ctx.fillText(o.label, left, ly);
    if (o.sub) {
      ctx.font = sub;
      ctx.strokeText(o.sub, left + mainW + 1, ly + 5);
      ctx.fillText(o.sub, left + mainW + 1, ly + 5);
    }
  }
  ctx.restore();
}
