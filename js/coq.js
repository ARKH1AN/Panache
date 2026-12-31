/* Coq original de Panache. Une plume de queue = une séance prévue. */
(function (racine) {
'use strict';
const TEINTES = ['bleu', 'blanc', 'rouge'];
/* plumes : liste d'états 'faite' | 'partielle' | 'vide' */
function coq(plumes, opt = {}) {
  const n = plumes.length, B = [120, 122];
  const f = plumes.map((e, i) => {
    const t = n === 1 ? .45 : i / (n - 1);
    const a = (-98 + t * 122) * Math.PI / 180;            // de la verticale vers la droite
    const L = 100 - 20 * Math.abs(t - .35), w = Math.min(30, 13 + 40 / n);
    const u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]];
    const P = (l, d) => (B[0] + u[0] * l + v[0] * d).toFixed(1) + ' ' + (B[1] + u[1] * l + v[1] * d).toFixed(1);
    const b = L * .30;                                     // courbure vers le bas
    const d = `M${P(0, 0)}C${P(L * .35, -w * .85)} ${P(L * .8, -w * .8)} ${P(L, b)}C${P(L * .78, w * .30)} ${P(L * .45, w * .42)} ${P(0, 0)}Z`;
    const c = TEINTES[Math.min(2, Math.floor(i * 3 / Math.max(n, 3)))];
    return `<path class="plume ${c} ${e}${opt.neuve === i ? ' neuve' : ''}" d="${d}"/>`;
  }).reverse().join('');
  return `<svg class="coq" viewBox="8 10 214 196" role="img" aria-label="${opt.label || 'Coq'}">
  <g class="queue">${f}</g>
  <path class="pattes" d="M84 162l-4 24M80 186l-16 4M80 186l-5 10M80 186l12 4M110 160l5 26M115 186l-16 4M115 186l-4 10M115 186l12 4"/>
  <path class="corps" d="M50 40C62 34 73 42 75 54C78 72 88 88 102 98C111 104 121 106 132 104C136 118 131 136 118 148L112 166L100 156C97 157 93 158 90 158L82 168L76 155C54 148 38 128 40 104C41 90 48 80 49 68C49 62 45 60 43 55C41 49 43 43 50 40Z"/>
  <path class="camail" d="M52 74L58 92L63 78L70 98L74 82L84 102L85 90"/>
  <path class="aile" d="M70 108C86 116 104 117 122 112C119 120 114 125 107 128L112 130C105 136 97 138 90 137L94 141C78 141 67 126 70 108Z"/>
  <path class="crete" d="M45 43C38 38 35 28 36 18C42 20 46 24 48 28C49 20 53 13 59 9C62 15 63 21 62 27C67 22 73 20 80 20C79 27 77 32 73 36C78 36 82 38 86 42C82 47 78 49 74 50C68 39 57 36 45 43Z"/>
  <path class="barbillon" d="M45 61C38 66 36 78 43 84C51 82 53 71 50 63Z"/>
  <path class="bec" d="M44 44L22 42L38 52L25 60L45 61C41 55 41 50 44 44Z"/>
  <circle class="oeil" cx="57" cy="50" r="2.8"/></svg>`;
}
racine.coq = coq;
})(globalThis);
