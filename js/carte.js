/* Carte de progression : courbes de niveau et itinéraire. Un jalon = une séance prévue. Dessin original, lieu imaginaire. */
(function (racine) {
'use strict';
const n1 = v => v.toFixed(1);
function courbes(W, H, cx, cy, pas, nb) {
  let s = '';
  for (let k = 1; k <= nb; k++) {
    const pts = [];
    for (let i = 0; i < 80; i++) {
      const a = i / 80 * Math.PI * 2, b = 1 + .17 * Math.sin(2 * a + .8 + k * .05) + .10 * Math.sin(3 * a - 1.1 - k * .09) + .05 * Math.sin(5 * a + k * .16);
      pts.push(n1(cx + Math.cos(a) * k * pas * 1.3 * b) + ' ' + n1(cy + Math.sin(a) * k * pas * b));
    }
    s += `<path class="${k % 5 ? 'niv' : 'niv maitre'}" d="M${pts.join('L')}Z"/>`;
  }
  return s;
}
const fond = `<svg class="relief" viewBox="0 0 390 380" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${courbes(390, 380, 322, 118, 15, 26)}</svg>`;
/* Sept points réguliers, puis le drapeau */
const point = i => [22 + i * 45, 78 - i * 5.500 + 10 * Math.sin(i * 1.05 + .5)];
const trace = (a, b) => { const p = []; for (let k = 0; k <= 48; k++) p.push(point(a + (b - a) * k / 48).map(n1).join(' ')); return 'M' + p.join('L'); };
function route(loin, fini) {
  const [x, y] = point(7);
  return `<svg viewBox="0 0 358 124" aria-hidden="true"><path class="route" d="${trace(0, 7)}"/>${loin > 0 || fini ? `<path class="route acquise" d="${trace(0, fini ? 7 : loin)}"/>` : ''}<g transform="translate(${n1(x)} ${n1(y)})"><path class="hampe" d="M0 0V-34"/><path fill="#0055A4" d="M-25-34h8v17h-8z"/><path class="fblanc" d="M-17-34h8v17h-8z"/><path fill="#EF4135" d="M-9-34h8v17h-8z"/><circle class="base" r="3.500"/></g></svg>`;
}
const plume = c => `<svg class="ico-plume" viewBox="0 0 24 24" aria-hidden="true"><path class="plume ${c}" d="M5 20C3 11 8 3 20 3C21 13 15 19 7 18Z"/><path class="tige" d="M4 21L14 9.500"/></svg>`;
racine.CARTE = { fond, route, point, plume };
})(globalThis);
