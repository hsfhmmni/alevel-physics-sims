// Predict → Observe → Explain panel.
// 1. Predict (optional): student taps a lettered answer and is told straight away
//    whether it is right, with the correct answer and the misconception explained.
//    Play is never locked.
// 2. Observe: what to watch while the simulation runs.
// 3. Explain: a question to think about, with a "Show model answer" button.
//    Nothing has to be typed.
// Content is plain data (see each sim's content.js), so teachers can edit wording.

/**
 * @param {HTMLElement} parent
 * @param {object} c  {predict: {question, options:[{text, correct}]}, observe, explain: {question, answer}, misconception}
 * @param {object} controls from createControls() (kept unlocked: predicting is optional)
 */
export function createPEO(parent, c, controls) {
  const box = document.createElement('div');
  box.className = 'peo';
  parent.appendChild(box);
  render(c);

  function render(content) {
    box.innerHTML = '';
    controls.lock(false);

    // ---- 1 Predict (optional) ----
    const p = el('section', 'peo-step', box);
    const ph = el('h3', '', p, '1 · Predict ');
    el('span', 'peo-optional', ph, '(optional)');
    el('p', '', p, content.predict.question);
    const opts = el('div', 'peo-options', p);
    const verdict = el('div', 'peo-verdict', p);
    verdict.hidden = true;
    verdict.setAttribute('aria-live', 'polite');
    const right = content.predict.options.find((x) => x.correct);

    content.predict.options.forEach((opt, i) => {
      const b = el('button', 'peo-option', opts);
      b.type = 'button';
      el('span', 'letter', b, String.fromCharCode(65 + i)); // A, B, C, D
      el('span', '', b, opt.text);
      b.addEventListener('click', () => {
        opts.querySelectorAll('button').forEach((x, j) => {
          x.disabled = true;
          // show which answer is correct, and mark the student's choice
          if (content.predict.options[j].correct) x.classList.add('is-correct');
        });
        b.classList.add('chosen');
        b.setAttribute('aria-pressed', 'true');
        showVerdict(opt, i);
      });
    });

    function showVerdict(opt, i) {
      verdict.innerHTML = '';
      verdict.className = `peo-verdict ${opt.correct ? 'ok' : 'no'}`;
      const rightLetter = String.fromCharCode(65 + content.predict.options.indexOf(right));
      el('p', 'peo-verdict-title', verdict, opt.correct
        ? `✓ Correct — ${String.fromCharCode(65 + i)} is right.`
        : `✗ Not quite. The answer is ${rightLetter}: ${right.text.charAt(0).toLowerCase()}${right.text.slice(1)}.`);
      if (content.misconception) el('p', '', verdict, content.misconception);
      el('p', 'peo-feedback', verdict, 'Press Play to see it happen.');
      verdict.hidden = false;
    }

    // ---- 2 Observe ----
    const o = el('section', 'peo-step', box);
    el('h3', '', o, '2 · Observe');
    el('p', '', o, content.observe);

    // ---- 3 Explain ----
    const e = el('section', 'peo-step', box);
    el('h3', '', e, '3 · Explain');
    el('p', '', e, content.explain.question);
    const reveal = el('button', 'btn', e, 'Show model answer');
    reveal.type = 'button';
    reveal.setAttribute('aria-expanded', 'false');
    const ans = el('p', 'peo-answer', e, content.explain.answer);
    ans.hidden = true;
    ans.id = `peo-answer-${Math.random().toString(36).slice(2, 8)}`;
    reveal.setAttribute('aria-controls', ans.id);
    reveal.addEventListener('click', () => {
      const open = ans.hidden;
      ans.hidden = !open;
      reveal.textContent = open ? 'Hide model answer' : 'Show model answer';
      reveal.setAttribute('aria-expanded', String(open));
    });
  }

  return { setContent: render };
}

function el(tag, cls, parent, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  parent.appendChild(n);
  return n;
}
