// Segmented button group for discrete choices (charge sign, field direction, mode).
// Uses real radio inputs so it works with keyboard and screen readers.

let uid = 0;

/**
 * @param {HTMLElement} parent
 * @param {object} o {label, options: [{value, text}], value, onChange, variant?}
 */
export function createToggle(parent, o) {
  const name = `toggle-${++uid}`;
  const wrap = document.createElement('fieldset');
  // variant 'seg' = segmented switch (label kept for screen readers only)
  wrap.className = `ctl toggle${o.variant ? ' ' + o.variant : ''}`;
  const legend = document.createElement('legend');
  legend.textContent = o.label;
  wrap.appendChild(legend);
  const group = document.createElement('div');
  group.className = 'toggle-group';
  wrap.appendChild(group);

  const api = { el: wrap, value: o.value, set, disable };
  const inputs = o.options.map((opt) => {
    const lab = document.createElement('label');
    const inp = document.createElement('input');
    inp.type = 'radio'; inp.name = name; inp.value = String(opt.value);
    inp.checked = opt.value === o.value;
    inp.addEventListener('change', () => { api.value = opt.value; o.onChange?.(opt.value); });
    const span = document.createElement('span');
    span.textContent = opt.text;
    lab.append(inp, span);
    group.appendChild(lab);
    return [inp, opt.value];
  });

  function set(v) { api.value = v; inputs.forEach(([inp, val]) => { inp.checked = val === v; }); }
  function disable(b) { inputs.forEach(([inp]) => { inp.disabled = b; }); }
  parent.appendChild(wrap);
  return api;
}
