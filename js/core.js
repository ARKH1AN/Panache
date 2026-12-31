/* Panache — logique pure : dates, saisies, calculs, contrat JSON v1.
   Aucun accès à l'écran ni au stockage : tout est testable avec Node. */
(function (racine) {
'use strict';

/* ---------- Dates (locales Europe/Paris, AAAA-MM-JJ) ---------- */
const JOUR = 86400000;
const enUTC = d => { const [a, m, j] = d.split('-').map(Number); return Date.UTC(a, m - 1, j); };
const deUTC = t => new Date(t).toISOString().slice(0, 10);
const aujourdhui = (t = Date.now()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t));
const plus = (d, n) => deUTC(enUTC(d) + n * JOUR);
const ecart = (a, b) => Math.round((enUTC(b) - enUTC(a)) / JOUR);
const rang = d => (new Date(enUTC(d)).getUTCDay() + 6) % 7; // lundi = 0
const lundiDe = d => plus(d, -rang(d));
const estDate = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(enUTC(d)) && deUTC(enUTC(d)) === d;
function semaineISO(d) {
  const jeudi = plus(lundiDe(d), 3), an = Number(jeudi.slice(0, 4));
  const n = 1 + Math.round(ecart(lundiDe(an + '-01-04'), lundiDe(d)) / 7);
  return { an, n, id: an + '-S' + String(n).padStart(2, '0') };
}
const fmtDate = (d, o) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', ...o }).format(new Date(enUTC(d)));
const dateLongue = d => fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' });
const dateAn = d => fmtDate(d, { day: 'numeric', month: 'long', year: 'numeric' });
const dateCourte = d => fmtDate(d, { day: 'numeric', month: 'short' });
const jourCourt = d => fmtDate(d, { weekday: 'short' }).replace('.', '');

function decompte(echeance, jour) {
  if (!echeance) return { n: null, texte: 'Fixe ta date' };
  const n = ecart(jour, echeance);
  return n > 0 ? { n, texte: 'J−' + n } : n === 0 ? { n, texte: 'Jour J' } : { n, texte: 'Échéance passée' };
}

/* ---------- Saisies à la française ---------- */
function lireNombre(s) {
  s = String(s ?? '').trim().replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
  if (s === '') return null;
  return /^\d+(\.\d+)?$|^\.\d+$/.test(s) ? Number(s) : NaN;
}
/* « 28 » = minutes ; « 28:30 » = mm:ss ; « 1:02:30 » = hh:mm:ss → secondes */
function lireDuree(s) {
  s = String(s ?? '').trim();
  if (s === '') return null;
  if (s.includes(':')) {
    const p = s.split(':').map(x => x.trim());
    if (p.length > 3 || !p.every(x => /^\d{1,3}$/.test(x))) return NaN;
    const n = p.map(Number);
    if (n[n.length - 1] > 59 || (n.length === 3 && n[1] > 59)) return NaN;
    return n.length === 3 ? n[0] * 3600 + n[1] * 60 + n[2] : n[0] * 60 + n[1];
  }
  const v = lireNombre(s);
  return v === null || isNaN(v) ? v === null ? null : NaN : Math.round(v * 60);
}
/* « 8 6 5 », « 8-6-5 », « 8, 6, 5 » → [8,6,5] */
function lireSeries(s) {
  s = String(s ?? '').trim();
  if (!s) return [];
  const p = s.split(/[\s,;/+\-–]+/).filter(Boolean);
  return p.every(x => /^\d{1,4}$/.test(x) && Number(x) > 0) ? p.map(Number) : null;
}
const nb = (v, dec = 0) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: dec }).format(v).replace('-', '−');
const deux = n => String(n).padStart(2, '0');
function horloge(s) {
  s = Math.round(s);
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
  return h ? h + ':' + deux(m) + ':' + deux(r) : m + ':' + deux(r);
}
function duree(s) {
  s = Math.round(s);
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
  if (h) return h + ' h' + (m ? ' ' + deux(m) : '');
  if (m) return m + ' min' + (r ? ' ' + deux(r) + ' s' : '');
  return r + ' s';
}
const allure = (sec, m) => sec > 0 && m > 0 ? sec * 1000 / m : null;
const fmtAllure = s => { s = Math.round(s); return Math.floor(s / 60) + ' min ' + deux(s % 60) + ' s/km'; };

/* ---------- Métriques ---------- */
const M = {
  seances:       { nom: 'Séances terminées', unite: '', f: v => nb(v), hebdo: true },
  dureeSec:      { nom: 'Temps d’activité', unite: 'min', f: duree, hebdo: true },
  distanceM:     { nom: 'Distance', unite: 'km', f: v => nb(v / 1000, 2) + ' km', hebdo: true },
  skiSec:        { nom: 'Ski, temps', unite: 'min', f: duree },
  pompesRep:     { nom: 'Pompes, total', unite: 'rép.', f: v => nb(v) + ' rép.', hebdo: true },
  tractionsRep:  { nom: 'Tractions, total', unite: 'rép.', f: v => nb(v) + ' rép.', hebdo: true },
  gainageSec:    { nom: 'Gainage, total', unite: 's', f: duree, hebdo: true },
  pompesSerie:   { nom: 'Pompes, meilleure série', unite: 'rép.', f: v => nb(v) + ' rép.', record: 1 },
  tractionsSerie:{ nom: 'Tractions, meilleure série', unite: 'rép.', f: v => nb(v) + ' rép.', record: 1 },
  gainageMaxSec: { nom: 'Gainage, plus long maintien', unite: 's', f: duree, record: 1 },
  temps5kmSec:   { nom: 'Temps moyen au 5 km', unite: '', f: horloge },
  distanceSortie:{ nom: 'Distance par course', unite: 'km', f: v => nb(v / 1000, 2) + ' km', record: 1 },
  dureeSortie:   { nom: 'Temps par activité', unite: 'min', f: duree },
  allure:        { nom: 'Allure par course', unite: '/km', f: fmtAllure, inverse: true },
  fcMoy:         { nom: 'FC moyenne', unite: 'bpm', f: v => nb(v) + ' bpm' },
  fcMax:         { nom: 'FC maximale', unite: 'bpm', f: v => nb(v) + ' bpm' },
  fcRepos:       { nom: 'FC de repos', unite: 'bpm', f: v => nb(v) + ' bpm' },
  vo2:           { nom: 'VO₂ max estimée', unite: 'ml/kg/min', f: v => nb(v, 1) + ' ml/kg/min' },
  poidsKg:       { nom: 'Poids', unite: 'kg', f: v => nb(v, 1) + ' kg' }
};
const OBJ_SEMAINE = ['seances', 'distanceM', 'dureeSec', 'pompesRep', 'tractionsRep', 'gainageSec'];
const OBJ_FINAL = ['pompesSerie', 'tractionsSerie', 'gainageMaxSec', 'temps5kmSec', ...OBJ_SEMAINE.slice(1)];
const PORTES = ['ski', 'velo', 'natation'];
/* Types proposés par sport ; le premier est le choix par défaut. */
const TYPES = { course: { libre: 'Course libre', fractionne: 'Fractionné' }, football: { match: 'Match', entrainement: 'Entraînement' }, ski: { alpin: 'Alpin', randonnee: 'Randonnée' } };
/* Avant la 1.3, une course portait un « protocole » en texte libre : seul « Fractionné » n'est pas une course libre. */
const typeDe = r => r.type || (r.sport === 'course' ? /fractionn/i.test(r.protocole || '') ? 'fractionne' : 'libre' : null);

const somme = a => { const v = a.filter(x => typeof x === 'number'); return v.length ? v.reduce((x, y) => x + y, 0) : null; };
const maxi = a => { const v = a.filter(x => typeof x === 'number'); return v.length ? Math.max(...v) : null; };
const series = (r, nom) => (r.exercices || []).filter(e => e.nom === nom).flatMap(e => e.series);
const realise = r => r.statut === 'faite' || r.statut === 'partielle';

/* ---------- État ---------- */
function etatVide(demo, jour) {
  return {
    schema: 1, demo: !!demo,
    reglages: { echeance: null, provisoire: true, debut: jour, devise: 'Debout avec le coq.', animations: true, prenom: '' },
    programmes: [], archives: [], locales: [], ajustements: {}, resultats: [], mesures: [], cibles: [], bilans: [], progressions: {}, sauvegardeLe: null
  };
}

/* Séances du plan, avec date effective. Une séance déplacée n'existe qu'une fois. */
function seancesPlan(etat) {
  return etat.programmes.flatMap(p => p.jours.flatMap(j => j.seances.map(s => {
    const a = etat.ajustements[s.id] || {}, res = etat.resultats.find(r => r.seanceId === s.id) || null;
    return { ...s, titre: a.titre || s.titre, dureeSec: a.dureeSec || s.dureeSec, initial: { date: j.date, titre: s.titre, dureeSec: s.dureeSec },
      date: (res && res.date) || a.date || j.date, repos: !!a.repos, plan: p.id, lundi: p.lundi, res };
  })));
}
function duJour(etat, date) {
  return { plan: seancesPlan(etat).filter(s => s.date === date),
    locales: etat.locales.filter(l => l.date === date).map(l => ({ ...l, res: etat.resultats.find(r => r.id === l.resId) || null })),
    libres: etat.resultats.filter(r => r.date === date && !r.seanceId && !etat.locales.some(l => l.resId === r.id)) };
}

/* Régularité d'une semaine : référence = plan initial de cette semaine, hors repos. */
function regularite(etat, lundi, jusquA) {
  const prog = etat.programmes.find(p => p.lundi === lundi);
  let s = seancesPlan(etat).filter(x => x.lundi === lundi && !x.repos);
  if (jusquA) s = s.filter(x => x.date <= jusquA);
  const n = st => s.filter(x => x.res && x.res.statut === st).length;
  const faites = n('faite'), total = s.length;
  return { total, faites, partielles: n('partielle'), manquees: n('manquee'), nonRenseignees: s.filter(x => !x.res).length,
    taux: total ? faites / total * 100 : null, texte: total ? faites + '/' + total : prog ? 'Repos prévu' : 'À planifier' };
}

function volume(etat, du, au) {
  const r = etat.resultats.filter(x => x.date >= du && x.date <= au && realise(x));
  const courses = r.filter(x => x.sport === 'course');
  const comp = courses.filter(x => x.dureeSec > 0 && x.distanceM > 0);
  const mes = k => etat.mesures.filter(m => m.date >= du && m.date <= au && typeof m[k] === 'number').sort((a, b) => a.date < b.date ? -1 : 1);
  const dern = k => { const l = mes(k); return l.length ? l[l.length - 1][k] : null; };
  const pond = r.filter(x => x.fcMoy > 0 && x.dureeSec > 0);
  return { nb: r.length,
    dureeSec: somme(r.map(x => x.dureeSec)), skiSec: somme(r.filter(x => x.sport === 'ski').map(x => x.dureeSec)),
    distanceM: somme(r.filter(x => !PORTES.includes(x.sport)).map(x => x.distanceM)), // ski, vélo et natation à part : leurs km fausseraient la distance à pied
    allure: comp.length ? allure(somme(comp.map(x => x.dureeSec)), somme(comp.map(x => x.distanceM))) : null,
    pompesRep: somme(r.flatMap(x => series(x, 'pompes'))), pompesSerie: maxi(r.flatMap(x => series(x, 'pompes'))),
    tractionsRep: somme(r.flatMap(x => series(x, 'tractions'))), tractionsSerie: maxi(r.flatMap(x => series(x, 'tractions'))),
    gainageSec: somme(r.flatMap(x => series(x, 'gainage'))), gainageMaxSec: maxi(r.flatMap(x => series(x, 'gainage'))),
    fcMoy: pond.length ? somme(pond.map(x => x.fcMoy * x.dureeSec)) / somme(pond.map(x => x.dureeSec)) : null,
    fcMax: maxi(r.map(x => x.fcMax)), fcRepos: dern('fcRepos'), vo2: dern('vo2') };
}
/* Temps moyen au 5 km : courses libres de 5 km inclus à 10 km exclus, temps total / distance totale × 5 km, sur 28 jours glissants. */
const compte5km = r => r.sport === 'course' && typeDe(r) === 'libre' && realise(r) && r.dureeSec > 0 && r.distanceM >= 5000 && r.distanceM < 10000;
function moyenne5km(etat, jour) {
  const r = etat.resultats.filter(x => compte5km(x) && x.date <= jour && x.date > plus(jour, -FENETRE));
  return r.length ? { v: somme(r.map(x => x.dureeSec)) / somme(r.map(x => x.distanceM)) * 5000, n: r.length, date: r.map(x => x.date).sort().at(-1) } : null;
}
const dates5km = etat => [...new Set(etat.resultats.filter(compte5km).map(r => r.date))].sort();
const valeurSemaine = (etat, lundi, k) => k === 'seances' ? regularite(etat, lundi).faites : volume(etat, lundi, plus(lundi, 6))[k];

function comparer(etat, lundi, jour, memesJours) {
  const enCours = lundi === lundiDe(jour), av = plus(lundi, -7);
  const n = enCours && memesJours ? rang(jour) : 6;
  const a = { ...volume(etat, lundi, plus(lundi, n)), reg: regularite(etat, lundi, n < 6 ? plus(lundi, n) : null) };
  const b = { ...volume(etat, av, plus(av, n)), reg: regularite(etat, av, n < 6 ? plus(av, n) : null) };
  a.seances = a.reg.total ? a.reg.faites : null; b.seances = b.reg.total ? b.reg.faites : null; a.taux = a.reg.taux; b.taux = b.reg.taux;
  const delta = k => a[k] === null || b[k] === null || a[k] === undefined || b[k] === undefined ? null
    : { abs: a[k] - b[k], rel: k !== 'taux' && b[k] !== 0 ? (a[k] - b[k]) / b[k] * 100 : null };
  return { a, b, delta, enCours, jours: n + 1 };
}

/* Série datée d'une métrique ponctuelle : [{date, v}] triée. */
function serie(etat, k) {
  let pts;
  if (['fcRepos', 'vo2', 'poidsKg'].includes(k)) pts = etat.mesures.filter(m => typeof m[k] === 'number').map(m => ({ date: m.date, v: m[k] }));
  else {
    const r = etat.resultats.filter(realise), courses = r.filter(x => x.sport === 'course');
    const de = (l, f) => l.map(x => ({ date: x.date, v: f(x), r: x })).filter(p => typeof p.v === 'number');
    const ex = { pompes: 'pompes', tractions: 'tractions', gainage: 'gainage' }, nomEx = Object.keys(ex).find(e => k.startsWith(e));
    if (nomEx) pts = de(r, x => (/Serie|Max/.test(k) ? maxi : somme)(series(x, nomEx)));
    else if (k === 'temps5kmSec') pts = dates5km(etat).map(d => moyenne5km(etat, d));
    else if (k === 'distanceSortie') pts = de(courses, x => x.distanceM);
    else if (k === 'skiSec') pts = de(r.filter(x => x.sport === 'ski'), x => x.dureeSec);
    else if (k === 'dureeSortie') pts = de(r, x => x.dureeSec);
    else if (k === 'allure') pts = de(courses, x => allure(x.dureeSec, x.distanceM));
    else pts = de(r, x => x[k]);
  }
  return pts.map((p, i) => ({ ...p, i })).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.i - b.i);
}
function record(etat, k) {
  const sens = M[k].record; if (!sens) return null;
  let best = null;
  for (const p of serie(etat, k)) if (!best || (p.v - best.v) * sens > 0) best = p;
  return best;
}

/* ---------- Objectifs ---------- */
function progression(depart, actuel, cible) {
  if (depart === null || depart === undefined || actuel === null || actuel === undefined) return { etat: 'À renseigner', pct: null, barre: 0 };
  if (depart === cible) return { etat: 'Départ égal à la cible', pct: null, barre: 0 };
  const pct = 100 * (actuel - depart) / (cible - depart);
  return { etat: pct >= 100 ? 'Cible atteinte' : 'En cours', pct, barre: Math.min(100, Math.max(0, pct)) };
}
const FENETRE = 28;
/* Valeur actuelle : meilleure valeur des 28 derniers jours, sinon dernière connue.
   Ainsi une séance légère ne fait pas « reculer » l'objectif. */
function suiviCible(etat, c, jour) {
  const haut = c.sens === 'hausse', opt = l => l.reduce((b, p) => !b || (haut ? p.v > b.v : p.v < b.v) ? p : b, null);
  let pts;
  if (c.metrique === 'temps5kmSec') { // moyenne glissante ; sans course récente, dernière valeur connue
    const m = moyenne5km(etat, jour), dern = dates5km(etat).filter(d => d <= jour).at(-1), act = m || (dern ? moyenne5km(etat, dern) : null), anc = moyenne5km(etat, plus(jour, -FENETRE));
    const d = m && anc ? Math.round(m.v) - Math.round(anc.v) : null;
    return { actuel: act, ancien: !m && !!act, tendance: d === null ? 'Données insuffisantes' : d === 0 ? 'Stable' : (d > 0) === haut ? 'Se rapproche' : 'S’éloigne', ...progression(c.depart, act ? act.v : null, c.cible) };
  }
  if (M[c.metrique].hebdo) {
    const sem = [...new Set(etat.resultats.filter(realise).map(r => lundiDe(r.date)))].filter(l => plus(l, 6) >= c.dateDepart).sort();
    pts = sem.map(l => ({ date: l, v: valeurSemaine(etat, l, c.metrique) })).filter(p => typeof p.v === 'number');
  } else pts = serie(etat, c.metrique).filter(p => p.date >= c.dateDepart);
  pts = pts.filter(p => p.date <= jour);
  const lim = plus(jour, -FENETRE), avant = plus(jour, -2 * FENETRE);
  const rec = pts.filter(p => p.date > lim), anc = pts.filter(p => p.date > avant && p.date <= lim);
  const act = rec.length ? opt(rec) : pts.length ? pts[pts.length - 1] : null;
  let tendance = 'Données insuffisantes';
  if (rec.length && anc.length) { const d = opt(rec).v - opt(anc).v; tendance = d === 0 ? 'Stable' : (d > 0) === haut ? 'Se rapproche' : 'S’éloigne'; }
  return { actuel: act, tendance, ...progression(c.depart, act ? act.v : null, c.cible) };
}

/* ---------- Validation du contrat ---------- */
const estObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const posOuNul = x => x === null || x === undefined || (typeof x === 'number' && isFinite(x) && x > 0);
const txt = (x, max) => typeof x === 'string' && x.length <= max;
const stable = x => Array.isArray(x) ? '[' + x.map(stable).join() + ']' : estObj(x) ? '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + stable(x[k])).join() + '}' : JSON.stringify(x);

function lireJSON(texte) {
  if (typeof texte !== 'string' || !texte.trim()) return { erreurs: ['Le fichier est vide.'] };
  if (texte.length > 20e6) return { erreurs: ['Le fichier est trop volumineux.'] };
  // Un programme copié depuis une conversation peut être entouré de ```json
  const t = texte.replace(/^\uFEFF/, '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try { return { objet: JSON.parse(t), erreurs: [] }; }
  catch { return { erreurs: ['Le fichier est illisible : il est incomplet ou n’est pas au format JSON.'] }; }
}

/* Renvoie {erreurs, programme}. `programme` est une copie réduite aux champs connus. */
function validerProgramme(o, demo) {
  const e = [], err = m => { if (e.length < 8) e.push(m); };
  if (!estObj(o)) return { erreurs: ['Le contenu n’est pas un programme.'] };
  if (o.type !== 'PROGRAMME') return { erreurs: [o.type === 'BILAN' ? 'Ce fichier est un bilan, pas un programme. C’est la réponse de Claude qu’il faut importer.' : o.type === 'SAUVEGARDE' ? 'Ce fichier est une sauvegarde. Utilise « Restaurer » dans les réglages.' : 'Type de fichier inconnu : un PROGRAMME est attendu.'] };
  if (o.version !== 1) return { erreurs: ['Version ' + String(o.version).slice(0, 20) + ' inconnue : cette application lit la version 1.'] };
  if (typeof o.demo !== 'boolean') err('Le champ « demo » doit valoir true ou false.');
  else if (o.demo !== demo) return { erreurs: [demo ? 'Ce programme est personnel : quitte la démo pour l’importer.' : 'Ce programme est un exemple de démonstration : il ne peut pas entrer dans ta base personnelle.'] };
  if (!estDate(o.lundi)) err('Le champ « lundi » n’est pas une date réelle.');
  else if (rang(o.lundi) !== 0) err('La date de début (' + o.lundi + ') n’est pas un lundi.');
  if (!Number.isInteger(o.revision) || o.revision < 1) err('La révision doit être un nombre entier à partir de 1.');
  if (e.length) return { erreurs: e };
  const attendu = semaineISO(o.lundi).id;
  if (o.id !== attendu) err('L’identifiant doit être ' + attendu + ' pour la semaine du ' + o.lundi + '.');
  if (o.bilanSource !== null) {
    const src = 'B-' + semaineISO(plus(o.lundi, -7)).id;
    if (o.bilanSource !== src) err('Le bilan source doit être ' + src + ' (semaine précédente) ou null.');
  }
  const c = o.coach;
  if (!estObj(c) || !txt(c.commentaire, 4000) || !txt(c.priorite, 500) || !txt(c.ajustement, 2000)) err('Le bloc « coach » doit contenir commentaire, priorite et ajustement.');
  if (!Array.isArray(o.objectifs)) err('La liste « objectifs » est absente.');
  else {
    o.objectifs.forEach((x, i) => {
      if (!estObj(x) || !OBJ_SEMAINE.includes(x.metrique)) err('Objectif ' + (i + 1) + ' : métrique non prise en charge.');
      else if (typeof x.cible !== 'number' || !isFinite(x.cible) || x.cible <= 0) err('Objectif ' + (i + 1) + ' : la cible doit être un nombre positif.');
    });
    if (new Set(o.objectifs.map(x => x && x.metrique)).size !== o.objectifs.length) err('Un même objectif figure deux fois.');
  }
  const ids = new Set();
  if (!Array.isArray(o.jours) || o.jours.length !== 7) err('Le programme doit contenir exactement 7 jours (' + (Array.isArray(o.jours) ? o.jours.length : 0) + ' trouvé' + (Array.isArray(o.jours) && o.jours.length > 1 ? 's' : '') + ').');
  else o.jours.forEach((j, i) => {
    const d = plus(o.lundi, i);
    if (!estObj(j) || j.date !== d) return err('Jour ' + (i + 1) + ' : la date attendue est ' + d + '.');
    if (!Array.isArray(j.seances)) return err(d + ' : la liste des séances est absente.');
    if (j.anecdote != null && !(estObj(j.anecdote) && txt(j.anecdote.texte, 400) && j.anecdote.texte.trim() && txt(j.anecdote.source, 1000) && j.anecdote.source.trim())) err(d + ' : l’anecdote doit contenir un texte (400 caractères au plus) et une source.');
    j.seances.forEach(s => {
      if (!estObj(s) || !txt(s.id, 80) || !s.id || ['__proto__', 'constructor', 'prototype'].includes(s.id)) return err(d + ' : une séance n’a pas d’identifiant valable.');
      if (ids.has(s.id)) err('L’identifiant de séance ' + s.id + ' figure deux fois.');
      ids.add(s.id);
      if (!txt(s.sport, 40) || !s.sport) err(s.id + ' : sport absent.');
      if (!txt(s.titre, 120) || !s.titre.trim()) err(s.id + ' : titre absent.');
      if (s.dureeSec === undefined || !posOuNul(s.dureeSec)) err(s.id + ' : la durée doit être un nombre de secondes positif ou null.');
      if (!Array.isArray(s.etapes) || !s.etapes.every(x => txt(x, 1000))) err(s.id + ' : les étapes doivent être une liste de textes.');
      if (s.court !== null && !txt(s.court, 1000)) err(s.id + ' : la variante courte doit être un texte ou null.');
    });
  });
  if (e.length) return { erreurs: e };
  return { erreurs: [], programme: { version: 1, type: 'PROGRAMME', demo: o.demo, id: o.id, revision: o.revision, lundi: o.lundi, bilanSource: o.bilanSource,
    coach: { commentaire: c.commentaire, priorite: c.priorite, ajustement: c.ajustement },
    objectifs: o.objectifs.map(x => ({ metrique: x.metrique, cible: x.cible })),
    jours: o.jours.map(j => ({ date: j.date, ...(j.anecdote ? { anecdote: { texte: j.anecdote.texte.trim(), source: j.anecdote.source.trim() } } : {}), seances: j.seances.map(s => ({ id: s.id, sport: s.sport, titre: s.titre, dureeSec: s.dureeSec, etapes: [...s.etapes], court: s.court })) })) } };
}

/* Compare au contenu existant. statut : nouveau | revision | identique | conflit */
function analyserImport(etat, p) {
  const infos = [], ancien = etat.programmes.find(x => x.lundi === p.lundi);
  const plat = q => new Map(q.jours.flatMap(j => j.seances.map(s => [s.id, { ...s, date: j.date }])));
  const neuf = plat(p), ailleurs = new Set(etat.programmes.filter(x => x !== ancien).flatMap(x => [...plat(x).keys()]));
  const doublon = [...neuf.keys()].find(id => ailleurs.has(id));
  if (doublon) return { statut: 'conflit', message: 'La séance ' + doublon + ' existe déjà dans une autre semaine.', infos };
  if (p.bilanSource && !etat.bilans.some(b => b.id === p.bilanSource)) infos.push('Le bilan ' + p.bilanSource + ' n’a pas été exporté depuis cette base.');
  if (!ancien) {
    const orphelin = [...neuf.keys()].find(id => etat.resultats.some(r => r.seanceId === id));
    return orphelin ? { statut: 'conflit', message: 'Un résultat est déjà rattaché à ' + orphelin + '.', infos } : { statut: 'nouveau', infos };
  }
  if (p.revision < ancien.revision) return { statut: 'conflit', message: 'La révision ' + ancien.revision + ' est déjà en place : ce fichier est plus ancien.', infos };
  if (p.revision === ancien.revision) return stable(p) === stable(ancien) ? { statut: 'identique', infos }
    : { statut: 'conflit', message: 'Une version différente de cette semaine porte déjà la révision ' + p.revision + '. Demande à Claude une révision ' + (p.revision + 1) + '.', infos };
  const vieux = plat(ancien);
  for (const [id, s] of vieux) {
    if (!etat.resultats.some(r => r.seanceId === id)) continue;
    if (!neuf.has(id)) return { statut: 'conflit', message: '« ' + s.titre + ' » a déjà un résultat et disparaît dans cette révision.', infos };
    if (stable(neuf.get(id)) !== stable(s)) return { statut: 'conflit', message: '« ' + s.titre + ' » a déjà un résultat et ne peut plus être modifiée.', infos };
  }
  const diff = [];
  for (const [id, s] of neuf) { const v = vieux.get(id); if (!v) diff.push({ t: 'ajout', s }); else if (stable(v) !== stable(s)) diff.push({ t: 'modif', s, v }); }
  for (const [id, s] of vieux) if (!neuf.has(id)) diff.push({ t: 'retrait', s });
  return { statut: 'revision', ancien, diff, infos };
}
/* Renvoie un nouvel état ; l'ancien n'est jamais modifié. */
function appliquerImport(etat, p, quand) {
  const a = analyserImport(etat, p);
  if (a.statut === 'identique') return etat;
  if (a.statut === 'conflit') throw new Error(a.message);
  const n = structuredClone(etat);
  if (a.ancien) {
    n.programmes = n.programmes.filter(x => x.lundi !== p.lundi);
    n.archives.push(structuredClone(a.ancien));
    // Un ajustement local tombe seulement si la révision change ou retire la séance.
    for (const d of a.diff) if (d.t !== 'ajout') { delete n.ajustements[d.s.id]; delete n.progressions[d.s.id]; }
  }
  n.programmes.push({ ...structuredClone(p) });
  n.programmes.sort((x, y) => x.lundi < y.lundi ? -1 : 1);
  return n;
}

/* ---------- Bilan ---------- */
function creerBilan(etat, lundi, ctx, opt = {}) {
  const aData = l => etat.programmes.some(p => p.lundi === l) || etat.resultats.some(r => lundiDe(r.date) === l) || etat.mesures.some(m => lundiDe(m.date) === l);
  const lundis = [plus(lundi, -21), plus(lundi, -14), plus(lundi, -7)].filter(aData).concat(lundi);
  const parPlan = new Map(seancesPlan(etat).map(s => [s.id, s.lundi]));
  const semaineDe = r => { const l = parPlan.get(r.seanceId); return l && lundis.includes(l) ? l : lundiDe(r.date); };
  const net = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined && v !== ''));
  const semaines = lundis.map(l => {
    const plan = etat.programmes.find(p => p.lundi === l) || null;
    const entree = { plan, resultats: etat.resultats.filter(r => semaineDe(r) === l).sort((a, b) => a.date < b.date ? -1 : 1).map(r => {
      const x = net({ ...r, note: opt.masquerNotes ? null : r.note, douleur: opt.masquerDouleurs ? null : r.douleur });
      x.seanceId = r.seanceId || null; x.exercices = r.exercices || []; if (typeDe(r)) x.type = typeDe(r); return x;
    }), mesures: etat.mesures.filter(m => lundiDe(m.date) === l).sort((a, b) => a.date < b.date ? -1 : 1).map(({ id, ...m }) => net(m)) };
    if (!plan) entree.lundi = l;
    const aj = seancesPlan(etat).filter(s => s.lundi === l && etat.ajustements[s.id]).map(s => net({ seanceId: s.id, date: etat.ajustements[s.id].date || null, repos: s.repos || null, titre: s.titre !== s.initial.titre ? s.titre : null, dureeSec: s.dureeSec !== s.initial.dureeSec ? s.dureeSec : null }));
    if (aj.length) entree.ajustements = aj; // champ additionnel facultatif
    return entree;
  });
  return { version: 1, type: 'BILAN', demo: etat.demo, id: 'B-' + semaineISO(lundi).id, lundi, echeance: etat.reglages.echeance, provisoire: etat.reglages.provisoire,
    cibles: structuredClone(etat.cibles), contexte: { fatigue: ctx.fatigue || null, contraintes: ctx.contraintes || '', note: opt.masquerNotes ? '' : ctx.note || '' }, semaines: structuredClone(semaines) };
}
const nomBilan = l => 'BILAN_' + semaineISO(l).id.replace('-', '_') + '.json';
const nomProgramme = l => 'PROGRAMME_' + semaineISO(l).id.replace('-', '_') + '.json';

/* ---------- Résultats et mesures ---------- */
const STATUTS = ['faite', 'partielle', 'manquee'];
function validerResultat(r) {
  const e = [];
  if (!estObj(r)) return ['Résultat illisible.'];
  if (!txt(r.id, 80) || !r.id) e.push('Résultat sans identifiant.');
  if (r.seanceId !== null && !txt(r.seanceId, 80)) e.push('Référence de séance invalide.');
  if (!estDate(r.date)) e.push('La date n’est pas valable.');
  if (!txt(r.sport, 40)) e.push('Le sport est absent.');
  if (!STATUTS.includes(r.statut)) e.push('Le statut n’est pas valable.');
  if (!posOuNul(r.dureeSec) || r.dureeSec > 86400) e.push('La durée n’est pas valable.');
  if (!posOuNul(r.distanceM) || r.distanceM > 500000) e.push('La distance n’est pas valable.');
  if (r.type != null && !(Object.hasOwn(TYPES, r.sport) && Object.hasOwn(TYPES[r.sport], r.type))) e.push('Le type d’activité n’est pas valable.');
  if (!posOuNul(r.deniveleM) || r.deniveleM > 20000) e.push('Le dénivelé n’est pas valable.');
  if (!posOuNul(r.crawlM) || !posOuNul(r.brasseM)) e.push('Les distances de nage ne sont pas valables.');
  else if (r.distanceM && (r.crawlM || 0) + (r.brasseM || 0) > r.distanceM) e.push('Crawl et brasse dépassent la distance totale.');
  for (const [k, n] of [['fcMoy', 'moyenne'], ['fcMax', 'maximale']]) if (!posOuNul(r[k]) || (r[k] && (r[k] < 30 || r[k] > 240))) e.push('La FC ' + n + ' doit être comprise entre 30 et 240 bpm.');
  if (r.fcMoy && r.fcMax && r.fcMoy > r.fcMax) e.push('La FC moyenne dépasse la FC maximale.');
  if (r.difficulte != null && !(Number.isInteger(r.difficulte) && r.difficulte >= 1 && r.difficulte <= 5)) e.push('La difficulté va de 1 à 5.');
  for (const k of ['note', 'douleur', 'protocole']) if (r[k] != null && !txt(r[k], 4000)) e.push('Texte trop long.');
  if (r.exercices != null && !(Array.isArray(r.exercices) && r.exercices.every(x => estObj(x) && txt(x.nom, 60) && ['rep', 'sec'].includes(x.unite) && Array.isArray(x.series) && x.series.every(v => typeof v === 'number' && isFinite(v) && v > 0)))) e.push('Les séries doivent être des nombres positifs.');
  return e;
}
const BORNES = { fcRepos: [25, 150, 'La FC de repos'], vo2: [10, 90, 'La VO₂ max'], poidsKg: [30, 250, 'Le poids'] };
function validerMesure(m) {
  if (!estObj(m) || !estDate(m.date)) return ['La date n’est pas valable.'];
  const e = []; let n = 0;
  for (const k in BORNES) if (m[k] != null) { n++; const [a, b, nom] = BORNES[k]; if (typeof m[k] !== 'number' || !(m[k] >= a && m[k] <= b)) e.push(nom + ' doit être comprise entre ' + a + ' et ' + b + '.'); }
  if (!n) e.push('Renseigne au moins une valeur.');
  return e;
}
function validerCible(c) {
  if (!estObj(c) || !OBJ_FINAL.includes(c.metrique)) return ['Choisis une métrique.'];
  const e = [];
  if (!(typeof c.cible === 'number' && isFinite(c.cible) && c.cible > 0)) e.push('La cible doit être un nombre positif.');
  if (c.depart !== null && !(typeof c.depart === 'number' && isFinite(c.depart) && c.depart >= 0)) e.push('Le départ doit être un nombre, ou rester vide.');
  if (!estDate(c.dateDepart)) e.push('La date de départ n’est pas valable.');
  if (!['hausse', 'baisse'].includes(c.sens)) e.push('Choisis un sens.');
  if (!e.length && c.depart !== null && ((c.sens === 'hausse' && c.cible < c.depart) || (c.sens === 'baisse' && c.cible > c.depart))) e.push(c.sens === 'hausse' ? 'Pour une hausse, la cible doit dépasser le départ.' : 'Pour une baisse, la cible doit être sous le départ.');
  return e;
}

/* ---------- Sauvegarde complète ---------- */
const creerSauvegarde = (etat, quand) => ({ version: 1, type: 'SAUVEGARDE', demo: etat.demo, creeLe: quand, etat: structuredClone(etat) });
function validerSauvegarde(o, demo) {
  if (!estObj(o) || o.type !== 'SAUVEGARDE') return { erreurs: ['Ce fichier n’est pas une sauvegarde complète.'] };
  if (o.version !== 1) return { erreurs: ['Version de sauvegarde inconnue.'] };
  if (o.demo !== demo) return { erreurs: [demo ? 'Cette sauvegarde est personnelle : quitte la démo pour la restaurer.' : 'Cette sauvegarde vient de la démo : elle ne peut pas entrer dans ta base personnelle.'] };
  const s = o.etat, e = [];
  if (!estObj(s) || s.schema !== 1 || s.demo !== demo) return { erreurs: ['Le contenu de la sauvegarde est incompatible.'] };
  for (const k of ['programmes', 'archives', 'locales', 'resultats', 'mesures', 'cibles', 'bilans']) if (!Array.isArray(s[k])) return { erreurs: ['La sauvegarde est incomplète : « ' + k + ' » manque.'] };
  if (!estObj(s.ajustements) || !estObj(s.progressions) || !estObj(s.reglages)) return { erreurs: ['La sauvegarde est incomplète.'] };
  const g = s.reglages;
  if ((g.echeance !== null && !estDate(g.echeance)) || !estDate(g.debut) || typeof g.provisoire !== 'boolean' || typeof g.animations !== 'boolean' || !txt(g.devise, 200) || !txt(g.prenom, 60)) e.push('Les réglages sont invalides.');
  for (const p of [...s.programmes, ...s.archives]) { const v = validerProgramme(p, demo); if (v.erreurs.length) e.push('Programme : ' + v.erreurs[0]); }
  for (const r of s.resultats) { const v = validerResultat(r); if (v.length) e.push('Résultat : ' + v[0]); }
  for (const m of s.mesures) { const v = validerMesure(m); if (v.length || !txt(m.id, 80)) e.push('Mesure : ' + (v[0] || 'identifiant absent.')); }
  for (const c of s.cibles) { const v = validerCible(c); if (v.length) e.push('Objectif : ' + v[0]); }
  for (const l of s.locales) if (!estObj(l) || !txt(l.id, 80) || !estDate(l.date) || !txt(l.titre, 200) || !txt(l.sport, 40) || !posOuNul(l.dureeSec)) e.push('Une activité ajoutée est invalide.');
  for (const b of s.bilans) if (!estObj(b) || !txt(b.id, 40) || !estDate(b.lundi)) e.push('Un bilan est invalide.');
  for (const a of Object.values(s.ajustements)) if (!estObj(a) || (a.date != null && !estDate(a.date)) || !posOuNul(a.dureeSec) || (a.titre != null && !txt(a.titre, 200))) e.push('Un déplacement est invalide.');
  for (const p of Object.values(s.progressions)) if (!estObj(p) || !Array.isArray(p.coches) || typeof p.acc !== 'number') e.push('Une séance en cours est invalide.');
  const unique = l => new Set(l).size === l.length, lies = s.resultats.map(r => r.seanceId).filter(Boolean);
  if (!unique(s.programmes.map(p => p.lundi)) || !unique(s.resultats.map(r => r.id)) || !unique(s.mesures.map(m => m.id)) || !unique(lies)) e.push('Des identifiants figurent deux fois.');
  const connus = new Set(s.programmes.flatMap(p => p.jours.flatMap(j => j.seances.map(x => x.id))));
  if (lies.some(id => !connus.has(id))) e.push('Un résultat renvoie à une séance inexistante.');
  return e.length ? { erreurs: [...new Set(e)].slice(0, 5) } : { erreurs: [], etat: structuredClone(s) };
}

racine.CARNET = { aujourdhui, plus, ecart, rang, lundiDe, estDate, semaineISO, dateLongue, dateAn, dateCourte, jourCourt, decompte, lireNombre, lireDuree, lireSeries, nb, horloge, duree, allure, fmtAllure,
  M, OBJ_SEMAINE, OBJ_FINAL, TYPES, typeDe, compte5km, moyenne5km, etatVide, seancesPlan, duJour, regularite, volume, valeurSemaine, comparer, serie, record, progression, suiviCible, series, realise, FENETRE,
  lireJSON, validerProgramme, analyserImport, appliquerImport, creerBilan, nomBilan, nomProgramme, validerResultat, validerMesure, validerCible, creerSauvegarde, validerSauvegarde, stable };
if (typeof module !== 'undefined') module.exports = racine.CARNET;
})(typeof globalThis !== 'undefined' ? globalThis : this);
