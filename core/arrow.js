// Draws a vector arrow on a canvas, in pixel coordinates.
// Vectors in physics have wildly different sizes (forces ~1e-15 N, speeds ~1e6 m/s),
// so the caller chooses a pixel length; this module only draws.

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x0,y0   tail, pixels
 * @param {number} dx,dy   direction in PHYSICS orientation (y up); only the direction is used
 * @param {number} lengthPx arrow length in pixels (0 = draw nothing)
 * @param {object} [o] {color, width, label}
 */
export function drawArrow(ctx, x0, y0, dx, dy, lengthPx, o = {}) {
  const mag = Math.hypot(dx, dy);
  if (!(mag > 0) || !(lengthPx > 0.5)) return;
  const ux = dx / mag;
  const uy = -dy / mag; // flip y: canvas y points down
  const x1 = x0 + ux * lengthPx;
  const y1 = y0 + uy * lengthPx;
  const head = Math.min(10, lengthPx * 0.4);
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = o.color ?? '#222';
  ctx.lineWidth = o.width ?? 2.5;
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
    ctx.font = 'italic bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(o.label, x1 + ux * 12, y1 + uy * 12);
  }
  ctx.restore();
}
