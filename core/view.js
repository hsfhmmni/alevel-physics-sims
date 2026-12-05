// Maps physics coordinates (metres, y up) to canvas pixels (y down),
// and keeps the canvas sharp and correctly sized on any screen.

/**
 * @param {HTMLCanvasElement} canvas
 * @param {object} world  visible region in metres: {xMin, xMax, yMin, yMax}
 * @param {function} [onResize] called after every resize (e.g. to redraw)
 */
export function createView(canvas, world, onResize) {
  const ctx = canvas.getContext('2d');
  const view = { ctx, canvas, world, scale: 1, ox: 0, oy: 0, width: 0, height: 0 };

  function fit() {
    // devicePixelRatio = real screen pixels per CSS pixel (2–3 on phones).
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // draw in CSS pixels from now on
    view.width = w;
    view.height = h;
    // Same scale in x and y so circles stay circles.
    const { xMin, xMax, yMin, yMax } = view.world;
    view.scale = Math.min(w / (xMax - xMin), h / (yMax - yMin)); // px per metre
    view.ox = (w - view.scale * (xMax - xMin)) / 2 - view.scale * xMin;
    view.oy = (h + view.scale * (yMax - yMin)) / 2 + view.scale * yMin;
    // Skip the callback during creation: the caller's variable holding this
    // view doesn't exist yet, so a redraw would crash.
    if (ready) onResize?.();
  }
  let ready = false;

  view.toPx = (x, y) => [view.ox + x * view.scale, view.oy - y * view.scale];
  view.lenPx = (metres) => metres * view.scale;
  view.setWorld = (wld) => { view.world = wld; fit(); };
  view.clear = () => ctx.clearRect(0, 0, view.width, view.height);

  new ResizeObserver(fit).observe(canvas);
  fit();
  ready = true;
  return view;
}
