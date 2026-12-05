// Labelled slider that always shows its value WITH its unit.
// Values are SI. `log: true` makes the slider logarithmic, useful when a
// quantity spans powers of ten (e.g. speed 1×10⁵ to 1×10⁷ m/s).

import { formatSIHtml } from './format.js';

let uid = 0;

/**
 * @param {HTMLElement} parent
 * @param {object} o {label, unit, min, max, value, log=false, steps=200, sig=3, onChange}
 * @returns {{value:number, set(v:number):void, el:HTMLElement, disable(b:boolean):void}}
 */
export function createSlider(parent, o) {
  const id = `slider-${++uid}`;
  const wrap = document.createElement('div');
  wrap.className = 'ctl slider';
  wrap.innerHTML = `
    <label for="${id}"><span class="ctl-label"></span> <output class="ctl-value"></output></label>
    <input type="range" id="${id}" min="0" max="${o.steps ?? 200}" step="1">`;
  wrap.querySelector('.ctl-label').textContent = o.label;
  const input = wrap.querySelector('input');
  const out = wrap.querySelector('output');
  const steps = o.steps ?? 200;

  const toPos = (v) => o.log
    ? (Math.log(v / o.min) / Math.log(o.max / o.min)) * steps
    : ((v - o.min) / (o.max - o.min)) * steps;
  const fromPos = (p) => o.log
    ? o.min * (o.max / o.min) ** (p / steps)
    : o.min + (p / steps) * (o.max - o.min);

  const api = {
    el: wrap,
    value: o.value,
    set(v) {
      api.value = Math.min(o.max, Math.max(o.min, v));
      input.value = String(Math.round(toPos(api.value)));
      out.innerHTML = formatSIHtml(api.value, o.unit, o.sig ?? 3);
    },
    disable(b) { input.disabled = b; },
  };
  input.addEventListener('input', () => {
    api.value = fromPos(+input.value);
    out.innerHTML = formatSIHtml(api.value, o.unit, o.sig ?? 3);
    o.onChange?.(api.value);
  });
  api.set(o.value);
  parent.appendChild(wrap);
  return api;
}
