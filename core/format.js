// Formats a number in SI with a prefix and unit, e.g. 0.0021 T → "2.1 mT".
// Pure function: tested in Node.

const PREFIXES = [
  [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''],
  [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f'],
];

/** Units that read better in scientific notation than with a prefix. */
const NO_PREFIX = new Set(['m/s', 'V/m', 'kg', 'C', 'J']);

export function formatSI(value, unit, sig = 3) {
  if (value === 0 || !Number.isFinite(value)) return `${Number.isFinite(value) ? 0 : '—'} ${unit}`.trim();
  const a = Math.abs(value);
  if (NO_PREFIX.has(unit)) {
    if (a >= 1e-2 && a < 1e4) return `${+value.toPrecision(sig)} ${unit}`;
    const exp = Math.floor(Math.log10(a));
    const mant = +(value / 10 ** exp).toPrecision(sig);
    return `${mant} × 10${superscript(exp)} ${unit}`;
  }
  for (const [f, p] of PREFIXES) {
    if (a >= f * 0.9995) return `${+(value / f).toPrecision(sig)} ${p}${unit}`;
  }
  const [f, p] = PREFIXES.at(-1);
  return `${+(value / f).toPrecision(sig)} ${p}${unit}`;
}

function superscript(n) {
  const map = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  return String(n).split('').map((c) => map[c]).join('');
}

const SUP = { '⁻': '−', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };

/**
 * Same value as formatSI, as HTML for readouts: the exponent in <sup> (so it uses the
 * page font, which has no superscript digits), a true minus sign, and the unit in <small>.
 * e.g. 3e6, 'm/s' → '3 × 10<sup>6</sup><small>m/s</small>'. Output contains only digits,
 * signs and the unit string, so it is safe to put into innerHTML.
 */
export function formatSIHtml(value, unit, sig = 3) {
  const text = formatSI(value, unit, sig);
  const cut = text.lastIndexOf(' ');
  let num = text.slice(0, cut);
  const u = text.slice(cut + 1);
  num = num.replace(/^-/, '−').replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `<sup>${[...m].map((c) => SUP[c]).join('')}</sup>`);
  return `${num}<small>${u}</small>`;
}
