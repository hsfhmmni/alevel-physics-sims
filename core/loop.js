// Fixed-time-step loop.
// The physics always advances in steps of exactly `dt` (simulated seconds),
// whatever the screen's frame rate. Real time between frames is saved in an
// "accumulator"; we take as many whole physics steps as fit, and keep the rest.
// This makes a 30 fps school laptop and a 120 fps phone give identical paths.

/**
 * Pure part (no browser APIs, so it is tested in Node).
 * @param {object} o
 * @param {number} o.dt         physics step, simulated seconds
 * @param {number} o.timeScale  simulated seconds per real second (slow motion < 1)
 * @param {function} o.step     called once per physics step
 * @param {number} [o.maxStepsPerFrame=2000] safety cap so a stalled tab can't freeze the page
 */
export function createStepper({ dt, timeScale, step, maxStepsPerFrame = 2000 }) {
  let acc = 0;
  return {
    /** Advance by `realSeconds` of wall-clock time. Returns number of steps taken. */
    advance(realSeconds) {
      acc += realSeconds * this.timeScale;
      let n = 0;
      while (acc >= this.dt && n < maxStepsPerFrame) {
        step(this.dt);
        acc -= this.dt;
        n++;
      }
      if (n === maxStepsPerFrame) acc = 0; // drop the backlog rather than freeze
      return n;
    },
    reset() { acc = 0; },
    dt,
    timeScale,
  };
}

/**
 * Browser wrapper: drives a stepper with requestAnimationFrame.
 * `draw()` is called once per screen frame, after the physics steps.
 */
export function createLoop({ stepper, draw }) {
  let running = false;
  let last = null;
  function frame(now) {
    if (!running) return;
    if (last !== null) stepper.advance(Math.min((now - last) / 1000, 0.1));
    last = now;
    draw();
    requestAnimationFrame(frame);
  }
  return {
    play() { if (!running) { running = true; last = null; requestAnimationFrame(frame); } },
    pause() { running = false; draw(); },
    /** One physics step, for the Step button. */
    stepOnce() { stepper.advance(stepper.dt / stepper.timeScale); draw(); },
    get running() { return running; },
  };
}
