// Play / Pause / Step / Reset bar.
// The Play button can be locked (used by the Predict panel until a prediction is made).

/**
 * @param {HTMLElement} parent
 * @param {object} loop   from createLoop()
 * @param {function} onReset
 */
export function createControls(parent, loop, onReset) {
  const bar = document.createElement('div');
  bar.className = 'transport';
  bar.innerHTML = `
    <button type="button" class="btn primary" data-a="play">▶ Play</button>
    <button type="button" class="btn" data-a="step" title="Advance one physics step">⏭ Step</button>
    <button type="button" class="btn" data-a="reset">↺ Reset</button>
    <span class="lock-note" hidden>Make a prediction first</span>`;
  const play = bar.querySelector('[data-a=play]');
  const step = bar.querySelector('[data-a=step]');
  const note = bar.querySelector('.lock-note');

  const refresh = () => { play.textContent = loop.running ? '⏸ Pause' : '▶ Play'; };
  play.addEventListener('click', () => { loop.running ? loop.pause() : loop.play(); refresh(); });
  step.addEventListener('click', () => { loop.pause(); loop.stepOnce(); refresh(); });
  bar.querySelector('[data-a=reset]').addEventListener('click', () => { loop.pause(); onReset(); refresh(); });

  parent.appendChild(bar);
  return {
    el: bar,
    refresh,
    /** Lock/unlock Play and Step (Reset always works). */
    lock(locked) {
      play.disabled = step.disabled = locked;
      note.hidden = !locked;
      if (locked) { loop.pause(); refresh(); }
    },
  };
}
