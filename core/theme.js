// Reads design tokens (CSS variables in core/styles.css) so canvas drawing uses the
// same colours and fonts as the page. One source of truth: change styles.css only.

const cache = new Map();

/** Value of a CSS custom property on :root, e.g. cssVar('--phys-E') → "#f5b83d". */
export function cssVar(name) {
  if (!cache.has(name)) {
    cache.set(name, getComputedStyle(document.documentElement).getPropertyValue(name).trim());
  }
  return cache.get(name);
}

/** Canvas font string using the site's fonts, e.g. font(500, 13) or font(400, 12, 'mono'). */
export function font(weight, size, family = 'sans', style = '') {
  const fam = family === 'mono' ? cssVar('--mono') : cssVar('--font');
  return `${style} ${weight} ${size}px ${fam}`.trim();
}

/** Run `redraw` once the web fonts have loaded (canvas text needs them ready). */
export function whenFontsReady(redraw) {
  if (document.fonts?.ready) document.fonts.ready.then(redraw);
}
