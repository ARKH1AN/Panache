/* Données entièrement fictives, calées sur la date du jour pour simuler un usage quotidien. */
(function (racine) {
'use strict';
const { plus, rang, lundiDe, semaineISO, PROTO_5KM } = CARNET;
const S = {
  velo:  ['velo', 'Sortie vélo', 3600, ['Départ facile 10 min', 'Allure régulière 45 min', 'Retour au calme 5 min'], null],
  nage:  ['natation', 'Natation', 2400, ['Échauffement 5 min', 'Longueurs faciles 30 min', 'Retour au calme 5 min'], null],
  course:['course', 'Course en aisance', 1800, ['Marche rapide 3 min', 'Course facile 24 min, tu dois pouvoir parler', 'Marche 3 min'], 'Marche rapide 3 min, puis course facile 7 min'],
  renfo: ['renforcement', 'Renfo haut du corps', 1500, ['Échauffement épaules et poignets 5 min', 'Pompes : 4 séries, garde 2 répétitions de marge, 90 s de repos', 'Tractions : 3 séries, élastique si besoin, 2 min de repos', 'Gainage : 3 maintiens propres, 60 s de repos', 'Étirements 4 min'], 'Pompes 3 séries, puis gainage 2 maintiens, sans se presser'],
  mob:   ['mobilite', 'Mobilité et récupération', 1200, ['Hanches et chevilles 8 min', 'Dos et épaules 7 min', 'Respiration calme 5 min'], 'Hanches et dos 10 min'],
  test:  ['course', '5 km chronométré', 2400, ['Échauffement 8 min', '5 km à allure régulière', 'Marche 4 min'], 'Course facile 10 min']
};
const COACH = [
  ['Première semaine. On installe le rythme, sans chercher la performance.', 'Régularité', 'Séances courtes et faciles.'],
  ['Deux séances terminées. Le créneau choisi fonctionne, on le garde.', 'Régularité', 'La course reste au même créneau.'],
  ['Trois séances et un premier 5 km de référence. Les jambes étaient lourdes après le vélo.', 'Récupération', 'Rien d’intense le lendemain du vélo.'],
  ['La séance partielle compte : tu as gardé le créneau. Les pompes avancent.', 'Régularité', 'Une option de 10 min chaque jour chargé.'],
  ['Quatre séances sur cinq, la meilleure semaine jusqu’ici. On ne change rien.', 'Continuité', 'Même charge, un maintien de gainage en plus.'],
  ['Le 5 km progresse à protocole identique. La FC seule ne permet pas de conclure. Objectif de la semaine : tenir les créneaux.', 'Régularité', 'Volume stable, renforcement placé quand tu es frais.']
];
function programme(lundi, idx, jourCourant) {
  const id = semaineISO(lundi).id, t = { 0: S.velo, 2: S.course, 3: S.nage, 4: S.renfo, 6: idx === 1 || idx === 4 ? S.test : idx === 0 ? S.mob : S.course };
  if (jourCourant !== null) { const r = jourCourant; if (r !== 4) { t[4] = t[r] && t[r] !== S.velo && t[r] !== S.nage ? t[r] : S.mob; t[r] = S.renfo; } }
  const c = COACH[idx] || ['Semaine d’exemple proposée d’après ton bilan fictif. On garde le même nombre de séances et on avance le renforcement.', 'Régularité', 'Une variante de 10 min sur chaque séance individuelle.'];
  return { version: 1, type: 'PROGRAMME', demo: true, id, revision: 1, lundi, bilanSource: idx ? 'B-' + semaineISO(plus(lundi, -7)).id : null,
    coach: { commentaire: c[0], priorite: c[1], ajustement: c[2] },
    objectifs: [{ metrique: 'seances', cible: idx < 2 ? 3 : 4 }, { metrique: 'distanceM', cible: 5000 + 500 * idx }, { metrique: 'pompesRep', cible: 16 + 3 * idx }],
    jours: [0, 1, 2, 3, 4, 5, 6].map(i => ({ date: plus(lundi, i), seances: t[i] ? [{ id: id + '-' + i, sport: t[i][0], titre: t[i][1], dureeSec: t[i][2], etapes: [...t[i][3]], court: t[i][4] }] : [] })) };
}
const PARCOURS = [ // f faite, p partielle, m manquée, dans l'ordre lun, mer, jeu, ven, dim
  'fmmfm', 'fmfmf', 'ffmpf', 'ffmff', 'fffpf'];
const POMPES = [[4, 3, 2], null, [5, 4], [6, 5, 4, 3], [7, 5], [8, 6, 5, 4]], TRAC = [[1, 1], null, [1], [2, 1, 1], [2, 1], [2, 2, 1]], GAIN = [[25, 20], null, [30], [35, 30, 25], [40], [45, 40, 30]];
function resultat(s, date, statut, w, n) {
  const r = { id: 'D-' + s.id, seanceId: s.id, date, sport: s.sport, statut, dureeSec: s.dureeSec, exercices: [] };
  if (statut === 'manquee') { r.dureeSec = null; return r; }
  if (statut === 'partielle') { r.dureeSec = Math.round(s.dureeSec * .5 / 60) * 60; r.note = 'Peu de temps, mais créneau tenu'; }
  if (s.sport === 'velo' || s.sport === 'natation') Object.assign(r, { fcMoy: 132 - w, fcMax: 158, difficulte: 3 });
  if (s.titre === S.test[1]) Object.assign(r, { protocole: PROTO_5KM, distanceM: 5000, dureeSec: w < 3 ? 1912 : 1834, fcMoy: w < 3 ? 163 : 161, fcMax: 179, difficulte: 4, note: w < 3 ? 'Vent de face, jambes lourdes' : 'Temps sec, bonnes sensations' });
  else if (s.sport === 'course') Object.assign(r, { protocole: 'Course facile', distanceM: 3900 + 170 * w + 60 * n, dureeSec: 1800, fcMoy: 150 - w, fcMax: 166, difficulte: 3 });
  if (s.sport === 'renforcement') { r.exercices = [['pompes', POMPES[w], 'rep'], ['tractions', TRAC[w], 'rep'], ['gainage', GAIN[w], 'sec']].filter(x => x[1]).map(([nom, series, unite]) => ({ nom, series, unite })); r.difficulte = 3; }
  return r;
}
function etatDemo(jour) {
  const e = CARNET.etatVide(true, plus(lundiDe(jour), -35)), l0 = lundiDe(jour), rj = rang(jour);
  e.reglages.echeance = plus(jour, 120); // date fictive
  for (let w = 0; w < 6; w++) {
    const lundi = plus(l0, 7 * (w - 5)), p = programme(lundi, w, w === 5 ? rj : null);
    e.programmes.push(p);
    const s = p.jours.flatMap(j => j.seances.map(x => ({ ...x, date: j.date })));
    if (w < 5) {
      s.forEach((x, i) => e.resultats.push(resultat(x, x.date, { f: 'faite', p: 'partielle', m: 'manquee' }[PARCOURS[w][i]], w, i)));
      e.mesures.push({ id: 'DM-' + w, date: plus(lundi, 6), fcRepos: [62, 61, 61, 59, 58][w], ...(w % 2 ? {} : { vo2: [41.2, 0, 41.8, 0, 42.4][w] }) });
      e.bilans.push({ id: 'B-' + semaineISO(lundi).id, lundi, fatigue: [4, 3, 3, 3, 2][w], contraintes: 'Semaine chargée', note: '' });
    } else {
      const passees = s.filter(x => x.date < jour); // la dernière reste à renseigner pour montrer la reprise
      passees.slice(0, passees.length > 1 ? -1 : undefined).forEach((x, i) => e.resultats.push(resultat(x, x.date, 'faite', w, i)));
    }
  }
  const d = plus(l0, -35);
  e.cibles = [
    { metrique: 'pompesSerie', sens: 'hausse', depart: 4, dateDepart: d, cible: 20 },
    { metrique: 'tractionsSerie', sens: 'hausse', depart: 1, dateDepart: d, cible: 5 },
    { metrique: 'gainageMaxSec', sens: 'hausse', depart: 25, dateDepart: d, cible: 120 },
    { metrique: 'temps5kmSec', sens: 'baisse', depart: 1912, dateDepart: d, cible: 1620 }];
  return e;
}
/* Rejoue le bilan fictif du cahier des charges (semaine 2027-S01). */
function etatReference(jour) {
  const b = structuredClone(EXEMPLES.bilan), e = CARNET.etatVide(true, b.lundi);
  Object.assign(e.reglages, { echeance: b.echeance, provisoire: b.provisoire });
  e.cibles = b.cibles;
  for (const s of b.semaines) { if (s.plan) e.programmes.push(s.plan); e.resultats.push(...s.resultats); e.mesures.push(...s.mesures.map((m, i) => ({ id: 'M' + i, ...m }))); }
  e.bilans = [{ id: b.id, lundi: b.lundi, ...b.contexte }];
  return e;
}
const semaineSuivante = jour => programme(plus(lundiDe(jour), 7), 6, null);
racine.DEMO = { etatDemo, etatReference, semaineSuivante };
})(globalThis);
