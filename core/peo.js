// Predict → Observe → Explain panel.
// 1. Predict: student picks an answer. Play stays locked until they do.
// 2. Observe: prompt telling them what to watch, shown once they have predicted.
// 3. Explain: a question with model-answer feedback revealed on request.
// Content is plain data (see each sim's content.js), so teachers can edit wording
// without touching code.

/**
 * @param {HTMLElement} parent
 * @param {object} c  {predict: {question, options:[{text, correct, feedback}]},
 *                     observe: string, explain: {question, answer}}
 * @param {object} controls from createControls(), locked until prediction made
 */
export function createPEO(parent, c, controls) {
  const box = document.createElement('section');
  box.className = 'peo';
  parent.appendChild(box);
  render(c);

  function render(content) {
    box.innerHTML = '';
    controls.lock(true);

    const p = el('div', 'peo-step', box);
    el('h3', '', p, '1 · Predict');
    el('p', '', p, content.predict.question);
    const opts = el('div', 'peo-options', p);
    const fb = el('p', 'peo-feedback', p);
    fb.hidden = true;

    const o = el('div', 'peo-step peo-locked', box);
    el('h3', '', o, '2 · Observe');
    el('p', '', o, content.observe);

    const e = el('div', 'peo-step peo-locked', box);
    el('h3', '', e, '3 · Explain');
    el('p', '', e, content.explain.question);
    const area = el('textarea', '', e);
    area.rows = 3;
    area.placeholder = 'Write your explanation, then compare with the model answer.';
    area.setAttribute('aria-label', 'Your explanation');
    const reveal = el('button', 'btn', e, 'Show model answer');
    reveal.type = 'button';
    const ans = el('p', 'peo-answer', e, content.explain.answer);
    ans.hidden = true;
    // After the student has watched and explained: say whether the prediction was right,
    // and name the misconception (if the content provides one).
    const verdict = el('p', 'peo-feedback', e);
    verdict.hidden = true;
    let chosen = null;
    reveal.addEventListener('click', () => {
      ans.hidden = false; reveal.hidden = true;
      const right = content.predict.options.find((x) => x.correct);
      if (chosen && right) {
        verdict.textContent = chosen.correct
          ? 'Your prediction was correct.'
          : `Your prediction was “${chosen.text}”. The correct answer is “${right.text}”.`;
        if (content.misconception) verdict.textContent += ' ' + content.misconception;
        verdict.hidden = false;
      }
    });

    content.predict.options.forEach((opt) => {
      const b = el('button', 'btn peo-option', opts, opt.text);
      b.type = 'button';
      b.addEventListener('click', () => {
        opts.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        b.classList.add('chosen');
        chosen = opt;
        // Feedback on the prediction is held back until after observing,
        // so the simulation (not a text box) is what corrects the misconception.
        fb.textContent = `You predicted: “${opt.text}”. Now press Play and see if you were right.`;
        fb.hidden = false;
        o.classList.remove('peo-locked');
        e.classList.remove('peo-locked');
        controls.lock(false);
      });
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
