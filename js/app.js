/* Panache — interface. Tout texte importé passe par html`` qui échappe le balisage. */
(async function () {
'use strict';
const VERSION = '1.3';
const APERCU = !!window.APERCU; // page de démonstration : ni base personnelle, ni fichiers
const { plus, lundiDe, rang, ecart, semaineISO, M } = CARNET;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Gabarits échappés ---------- */
const brut = s => ({ brut: String(s) });
const esc = v => v === null || v === undefined || v === false || v === true ? '' : Array.isArray(v) ? v.map(esc).join('') : typeof v === 'object' && 'brut' in v ? v.brut
  : String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const html = (s, ...v) => brut(s.reduce((a, x, i) => a + x + (i < v.length ? esc(v[i]) : ''), ''));

const TRACES = {
  accueil: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', programme: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', performances: 'M4 20V10M10 20V4M16 20v-8M21 20H3', objectifs: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8z',
  reglages: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', plus: 'M12 5v14M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5', gauche: 'M14.5 5l-7 7 7 7', droite: 'M9.5 5l7 7-7 7', fermer: 'M6 6l12 12M18 6L6 18',
  chrono: 'M12 6a7.5 7.5 0 100 15 7.5 7.5 0 000-15zM12 10v4l2.5 1.5M9.5 3h5', lune: 'M19.5 14.5A8 8 0 119.5 4.5a6.5 6.5 0 0010 10z', importer: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M4 20h16', exporter: 'M12 15V4M7.5 8.5L12 4l4.5 4.5M4 20h16',
  deplacer: 'M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4', crayon: 'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3', etoile: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z', eclair: 'M13 3L5 14h6l-1 7 8-11h-6z', tiret: 'M7 12h10',
  course: 'M15 4.5a1 1 0 110 .1M6 11l3-3.5 4 .5-2 5 4 3v5M11 13l-2 3.500H5M13 8l2 3h4', football: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8l3.800 2.800-1.500 4.400H9.700L8.200 10.800zM12 8V3.200M15.800 10.800l4.500-1.600M14.300 15.200l2.800 4M9.700 15.200l-2.800 4M8.200 10.800L3.700 9.200',
  renforcement: 'M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12', mobilite: 'M12 4.500a1 1 0 110 .1M12 8v6M5 9.500l7-1.500 7 1.500M12 14l-6 2.500 5 2.500M12 14l6 2.500-5 2.500', velo: 'M6 13a4 4 0 100 8 4 4 0 000-8zM18 13a4 4 0 100 8 4 4 0 000-8zM6 17l4-8h5l3 8M10 9l3 8H6M14 5h3', ski: 'M15.500 4a1 1 0 110 .1M9 8l4-1 2 4-4 3 2 4M3 16l17 5M15 9l4 1M9 8l-3 5', natation: 'M3 18c2 0 2-1.500 4.500-1.500S10 18 12 18s2-1.500 4.500-1.500S19 18 21 18M6 13l5-4 5 4M11 9l-3-3M18 8a1.300 1.300 0 110 .1', marche: 'M13 4a1 1 0 110 .1M12 8l-1 6 3 3v4M11 14l-2 7M8 12l4-4 4 4', autre: 'M12 4v16M4 12h16M6.500 6.500l11 11M17.500 6.500l-11 11'
};
const ico = (n, c = '') => brut(`<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRACES[n] || TRACES.autre}"/></svg>`);
const SPORTS = { course: 'Course', football: 'Football', renforcement: 'Renforcement', mobilite: 'Mobilité', marche: 'Marche', velo: 'Vélo', natation: 'Natation', ski: 'Ski', autre: 'Autre' };
const nomSport = s => SPORTS[s] || s;
const devise = d => d === 'Debout avec le coq.' ? 'Discipline et régularité.' : d; // devise par défaut de ce style
const maj = s => s.charAt(0).toUpperCase() + s.slice(1);
const TEINTES_COQ = ['bleu', 'blanc', 'rouge'];
const pl = (n, m) => n + ' ' + m + (n > 1 ? 's' : '');
const uid = p => p + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);

/* ---------- État de l'application ---------- */
let mode = APERCU ? 'demo' : DB.pref.lire(), etat = null, onglet = 'accueil', semaine, periode = 30, metrique = 'pompesSerie', memesJours = true;
let jour = CARNET.aujourdhui();
semaine = lundiDe(jour);
const canal = 'BroadcastChannel' in window ? new BroadcastChannel('carnet') : null;
let file = Promise.resolve();
/* Seule porte d'écriture : on modifie une copie, on l'enregistre, puis on l'affiche. */
function modifier(fn) {
  const tache = file.then(async () => {
    const n = structuredClone(etat), r = fn(n), suivant = r && r.schema ? r : n;
    await DB.ecrire(mode, suivant);
    etat = suivant; canal?.postMessage(mode); rendre();
  });
  file = tache.catch(() => {});
  return tache.catch(e => { console.error(e); toast('Enregistrement impossible. Rien n’a été modifié.'); throw e; });
}
async function charger(m, creer) {
  await file;
  let e = await DB.lire(m);
  if (!e || creer) { e = creer || (m === 'demo' ? DEMO.etatDemo(jour) : CARNET.etatVide(false, jour)); await DB.ecrire(m, e); }
  mode = m; etat = e; DB.pref.ecrire(m); semaine = lundiDe(jour);
  if (m === 'perso') navigator.storage?.persist?.().catch(() => {});
}
canal && (canal.onmessage = async e => { if (e.data === mode && etat) { etat = await DB.lire(mode) || etat; rendre(); } });

/* ---------- Éléments partagés ---------- */
const LIB = { faite: 'Faite', partielle: 'Partielle', manquee: 'Passée', prevue: 'Prévue', repos: 'Repos' };
const statutDe = s => s.res ? s.res.statut : s.repos || s.sport === 'repos' ? 'repos' : 'prevue';
const pastille = st => html`<span class="statut ${st}">${st === 'faite' ? ico('check') : st === 'repos' ? ico('lune') : st === 'manquee' ? ico('tiret') : brut('<i></i>')}${LIB[st]}</span>`;
function plumesDe(l) {
  const s = CARNET.seancesPlan(etat).filter(x => x.lundi === l && !x.repos).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  const o = s.filter(x => x.res?.statut === 'faite').map(() => 'faite').concat(s.filter(x => x.res?.statut === 'partielle').map(() => 'partielle'));
  return o.concat(Array(s.length - o.length).fill('vide'));
}
const barre = (pct, c = '') => html`<div class="barre ${c}"><b style="width:${Math.min(100, Math.max(0, pct))}%"></b></div>`;
const btn = (a, t, c = '', d = {}) => html`<button type="button" class="btn ${c}" data-a="${a}" ${brut(Object.entries(d).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' '))}>${t}</button>`;
const distRes = r => r.sport === 'natation' ? CARNET.nb(r.distanceM) + ' m' : M.distanceM.f(r.distanceM);
const typeRes = r => { const t = CARNET.typeDe(r); return t && CARNET.TYPES[r.sport]?.[t]; };
/* « Course libre » est le cas courant : on ne le répète pas à chaque ligne. */
const ligneRes = r => [CARNET.realise(r) && CARNET.typeDe(r) !== 'libre' && typeRes(r), r.dureeSec && CARNET.duree(r.dureeSec), r.distanceM && distRes(r), r.sport === 'course' && r.distanceM && r.dureeSec && CARNET.fmtAllure(CARNET.allure(r.dureeSec, r.distanceM)), r.fcMoy && 'FC ' + r.fcMoy + (r.fcMax ? ' / ' + r.fcMax : ''), ...(r.exercices || []).map(e => maj(e.nom) + ' ' + e.series.join('-') + (e.unite === 'sec' ? ' s' : ''))].filter(Boolean).join(' · ');
const detailRes = r => html`<p>${ligneRes(r)}</p>${r.deniveleM || r.crawlM || r.brasseM ? html`<p>${[r.deniveleM && 'Dénivelé ' + CARNET.nb(r.deniveleM) + ' m', r.crawlM && 'Crawl ' + CARNET.nb(r.crawlM) + ' m', r.brasseM && 'Brasse ' + CARNET.nb(r.brasseM) + ' m'].filter(Boolean).join(' · ')}</p>` : ''}${r.difficulte ? html`<p>Difficulté ${r.difficulte}/5</p>` : ''}${r.note ? html`<p>${r.note}</p>` : ''}${r.douleur ? html`<p>Douleur : ${r.douleur}</p>` : ''}`;
const coach = (p, titre) => html`<section class="bloc coach"><h2>${titre}</h2><p class="mot">${p.coach.commentaire}</p><dl><dt>Priorité</dt><dd>${p.coach.priorite}</dd><dt>Ajustement</dt><dd>${p.coach.ajustement}</dd></dl></section>`;
function objectifsSemaine(l) {
  const p = etat.programmes.find(x => x.lundi === l);
  if (!p || !p.objectifs.length) return '';
  return html`<section class="bloc"><h2>Objectifs de la semaine</h2>${p.objectifs.map(o => {
    const v = CARNET.valeurSemaine(etat, l, o.metrique);
    return html`<div class="obj"><div><span>${M[o.metrique].nom}</span><b>${v === null ? 'À renseigner' : M[o.metrique].f(v)} <small>/ ${M[o.metrique].f(o.cible)}</small></b></div>${barre((v || 0) / o.cible * 100, v >= o.cible ? 'ok' : '')}</div>`;
  })}</section>`;
}

/* ---------- Accueil ---------- */
/* Source d'une anecdote : seule une adresse https devient un lien, affiché par son nom de domaine. */
function source(t) { const u = /^https:\/\/[^\s;]+/.exec(t)?.[0]; let h = null; try { h = u && new URL(u).hostname.replace(/^www\./, ''); } catch { /* texte simple */ } return h ? html`Source : <a href="${u}" target="_blank" rel="noopener noreferrer">${h}</a>` : 'Source : ' + t; }
function vueAccueil() {
  const g = etat.reglages, dc = CARNET.decompte(g.echeance, jour), l = lundiDe(jour), plumes = plumesDe(l), reg = CARNET.regularite(etat, l), prog = etat.programmes.find(p => p.lundi === l), suivante = etat.programmes.find(p => p.lundi === plus(l, 7)), anecdote = prog?.jours.find(j => j.date === jour)?.anecdote;
  const h = Number(new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', hourCycle: 'h23' }).format(new Date()).slice(0, 2));
  const ciel = h >= 5 && h < 10 ? 'aube' : h < 18 && h >= 10 ? 'plein' : h >= 18 && h < 22 ? 'soir' : 'nuit';
  const d = CARNET.duJour(etat, jour), tout = [...d.plan, ...d.locales], aFaire = tout.filter(s => statutDe(s) === 'prevue'), faits = tout.filter(s => s.res).concat(d.libres.map(r => ({ res: r })));
  const manque = plumes.length - reg.faites - reg.partielles;
  const legende = !prog ? 'Chaque séance prévue deviendra une plume.' : !plumes.length ? 'Semaine de repos. Le coq se repose aussi.' : reg.faites === reg.total ? 'Plumage complet. Belle semaine.' : !(reg.faites + reg.partielles) ? pl(plumes.length, 'plume') + ' à gagner cette semaine.' : html`<b>${pl(reg.faites, 'plume')} sur ${reg.total}</b> cette semaine${reg.partielles ? ', ' + pl(reg.partielles, 'partielle') : ''}.`;
  return html`<header class="hero ${ciel}">${brut(CARTE.fond)}
    <div class="salut"><p>${h >= 18 || h < 5 ? 'Bonsoir' : 'Bonjour'}${g.prenom ? ' ' + g.prenom : ''}<small>${maj(CARNET.dateLongue(jour))}</small></p><button class="rond" data-a="reglages" aria-label="Réglages">${ico('reglages')}</button></div>
    <div class="scene"><button class="jn" data-a="echeance" aria-label="Modifier l’échéance"><strong class="${dc.n > 0 && dc.n < 1000 ? '' : 'long'}">${dc.texte}</strong><span>${g.echeance ? CARNET.dateAn(g.echeance) : 'Choisir l’échéance'}${ico('crayon')}</span>${g.echeance && g.provisoire ? html`<em>Date provisoire</em>` : ''}</button>${brut(coq(plumes.length ? plumes : Array(5).fill('vide'), { label: 'Coq, ' + reg.faites + ' plumes sur ' + reg.total }))}</div>
    <p class="plumes">${legende}</p>${anecdote ? html`<div class="anecdote"><button type="button" data-a="anecdote" aria-expanded="false" aria-controls="source"><span>${anecdote.texte}</span></button><small id="source" hidden>${source(anecdote.source)}</small></div>` : ''}</header>
  <div class="page">
    ${bande(l)}
    ${aFaire.length ? aFaire.map((s, i) => mission(s, i)) : !prog && !tout.length && suivante ? html`<section class="mission"><h1>Ta prochaine semaine est prête</h1><p>Elle commence le ${CARNET.dateLongue(suivante.lundi)}. D’ici là, tu peux noter ce que tu fais.</p>${btn('semaine', html`${ico('programme')}Voir la semaine`, 'fort', { l: suivante.lundi })}${btn('ajouter', html`${ico('plus')}Ajouter une activité`, 'clair', { date: jour })}</section>`
    : !prog && !tout.length ? html`<section class="mission"><h1>Prépare ta prochaine semaine</h1><p>Importe le programme validé avec Claude, ou note simplement ce que tu fais aujourd’hui.</p>${btn('importer', html`${ico('importer')}Importer ma semaine`, 'fort')}${btn('ajouter', html`${ico('plus')}Ajouter une activité`, 'clair', { date: jour })}</section>`
    : faits.length ? html`<section class="mission accomplie"><p class="sur">Mission du jour</p><h1>Mission accomplie</h1><p>${demain()}</p></section>`
    : html`<section class="mission repos"><p class="sur">Mission du jour</p><h1>Récupérer</h1><p>Le repos fait partie du programme : c’est là que le travail paie. ${demain()}</p>${btn('mesure', 'Noter ma FC de repos', 'clair')}</section>`}
    ${faits.map(s => html`<button class="fait" data-a="${s.id ? 'seance' : 'resultat'}" data-id="${s.id || s.res.id}">${ico(s.res.sport)}<span><b>${s.titre || nomSport(s.res.sport)}</b><small>${ligneRes(s.res) || LIB[s.res.statut]}</small></span>${pastille(s.res.statut)}</button>`)}
    ${reprise(l)}
    ${objectifsSemaine(l)}
    ${dernierCoach()}
    ${devise(g.devise) ? html`<p class="devise">${devise(g.devise)}</p>` : ''}
  </div>`;
  function demain() { const s = CARNET.duJour(etat, plus(jour, 1)); const x = [...s.plan, ...s.locales].find(y => statutDe(y) === 'prevue'); return x ? 'Demain : ' + x.titre + (x.dureeSec ? ', ' + CARNET.duree(x.dureeSec) : '') + '.' : 'Demain, rien de prévu.'; }
}
function mission(s, i) {
  const enCours = etat.progressions[s.id];
  return html`<section class="mission"><p class="sur">${i ? 'Ensuite' : 'Mission du jour'}</p><h1>${s.titre}</h1><p class="meta">${ico(s.sport)}${nomSport(s.sport)}${s.dureeSec ? ' · ' + CARNET.duree(s.dureeSec) : ''}${s.etapes?.length ? ' · ' + pl(s.etapes.length, 'étape') : ''}</p>
    ${btn('seance', enCours ? 'Reprendre' : 'Commencer', 'fort', { id: s.id })}
    <div class="duo">${s.court ? btn('courte', html`${ico('eclair')}Je n’ai que 10 min`, 'clair', { id: s.id }) : ''}${btn('finir', html`${ico('check')}C’est fait`, 'clair', { id: s.id })}</div></section>`;
}
/* Une séance récente sans saisie : on propose, sans reproche. */
function reprise(l) {
  const s = CARNET.seancesPlan(etat).filter(x => x.date < jour && x.date >= l && statutDe(x) === 'prevue').sort((a, b) => a.date < b.date ? 1 : -1)[0];
  if (!s) return '';
  return html`<section class="reprise"><p><b>${s.titre}</b>, ${CARNET.dateLongue(s.date).split(' ').slice(0, 2).join(' ')}. Pas encore renseignée.</p><div class="trio">${btn('finir', 'Je l’ai faite', '', { id: s.id })}${btn('deplacer', 'La replacer', '', { id: s.id })}${btn('passer', 'Passer', '', { id: s.id })}</div></section>`;
}
/* Itinéraire : toujours sept jours, repos compris. Chaque séance prévue porte la plume à gagner. */
function bande(l) {
  const total = plumesDe(l).length, faites = plumesDe(l).filter(e => e === 'faite').length; let f = 0, q = 0;
  const jours = [0, 1, 2, 3, 4, 5, 6].map(i => {
    const d = plus(l, i), x = CARNET.duJour(etat, d), plan = x.plan.filter(s => !s.repos), autres = [...x.locales.filter(s => s.sport !== 'repos'), ...x.libres.map(r => ({ res: r, sport: r.sport }))];
    const teinte = k => TEINTES_COQ[Math.min(2, Math.floor(k * 3 / Math.max(total, 3)))];
    const marques = plan.map(s => { const st = statutDe(s); return { st, c: st === 'faite' ? teinte(f++) : st === 'partielle' ? teinte(faites + q++) : '' }; });
    return { d, i, marques, autre: autres[0], texte: plan.length ? marques.map(m => LIB[m.st]).join(', ') : autres.length ? 'activité ajoutée' : 'repos' };
  });
  const loin = jours.filter(j => j.marques.some(m => m.st === 'faite' || m.st === 'partielle')).at(-1)?.i ?? -1;
  return html`<section class="bloc"><h2>L’itinéraire de la semaine</h2><div class="trajet">${brut(CARTE.route(loin, total > 0 && faites === total))}${jours.map(j => { const [x, y] = CARTE.point(j.i);
    return html`<button data-a="jour" data-date="${j.d}" class="${j.d === jour ? 'auj' : ''}" style="left:${x / 3.58}%;top:${y / 1.24}%" aria-label="${CARNET.dateLongue(j.d)}, ${j.texte}"><span>${j.marques.length ? j.marques.slice(0, 2).map(m => m.st === 'manquee' ? ico('tiret') : brut(CARTE.plume(m.c + ' ' + (m.st === 'prevue' ? 'vide' : m.st)))) : j.autre ? ico(j.autre.sport) : ico('lune')}</span><small>${CARNET.jourCourt(j.d)}</small></button>`; })}</div>
    <p class="aide">Une plume par séance prévue. La lune indique un jour de repos.</p></section>`;
}
function dernierCoach() { const p = etat.programmes.filter(x => x.lundi <= jour).at(-1); return p ? coach(p, 'Le mot du coach') : ''; }

/* ---------- Programme ---------- */
function vueProgramme() {
  const l = semaine, prog = etat.programmes.find(p => p.lundi === l), reg = CARNET.regularite(etat, l), iso = semaineISO(l);
  return html`<header class="tete"><div class="semnav"><button class="rond" data-a="sem" data-n="-7" aria-label="Semaine précédente">${ico('gauche')}</button><div><h1>Semaine ${iso.n}</h1><p>${CARNET.dateCourte(l)} au ${CARNET.dateCourte(plus(l, 6))}${l === lundiDe(jour) ? ', en cours' : ''}</p></div><button class="rond" data-a="sem" data-n="7" aria-label="Semaine suivante">${ico('droite')}</button></div>
    <div class="outils">${btn('importer', html`${ico('importer')}Importer`)}${btn('bilan', html`${ico('exporter')}Bilan`)}${btn('ajouter', html`${ico('plus')}Ajouter`, '', { date: l === lundiDe(jour) ? jour : l })}</div></header>
  <div class="page">
    ${prog ? html`<p class="resume"><b>${reg.texte}</b> ${reg.total ? (reg.faites > 1 ? 'séances terminées' : 'séance terminée') + (reg.partielles ? ' · ' + pl(reg.partielles, 'partielle') : '') : ''}</p>` : html`<p class="resume">Aucun programme pour cette semaine.</p>`}
    <ol class="jours">${[0, 1, 2, 3, 4, 5, 6].map(i => jourLigne(plus(l, i), !!prog))}</ol>
    ${prog ? [objectifsSemaine(l), coach(prog, 'Le mot du coach')] : ''}
    ${l !== lundiDe(jour) ? btn('sem', 'Revenir à cette semaine', 'large', { n: 0 }) : ''}
  </div>`;
}
function jourLigne(d, prog) {
  const x = CARNET.duJour(etat, d), t = [...x.plan, ...x.locales];
  return html`<li class="${d === jour ? 'auj' : ''}" id="j-${d}"><div class="jdate"><small>${CARNET.jourCourt(d)}</small><b>${Number(d.slice(8))}</b></div><div class="jcont">
    ${t.map(s => html`<button class="seance" data-a="seance" data-id="${s.id}">${ico(s.sport === 'repos' ? 'lune' : s.sport)}<span><b>${s.titre}</b><small>${s.res ? ligneRes(s.res) || LIB[s.res.statut] : [s.dureeSec && CARNET.duree(s.dureeSec), s.lundi && s.lundi !== lundiDe(d) && 'reportée de la semaine ' + semaineISO(s.lundi).n, s.lundi && s.lundi === lundiDe(d) && s.initial.date !== d && 'prévue ' + CARNET.dateLongue(s.initial.date).split(' ')[0], !s.lundi && 'ajoutée'].filter(Boolean).join(' · ')}</small></span>${pastille(statutDe(s))}</button>`)}
    ${x.libres.map(r => html`<button class="seance" data-a="resultat" data-id="${r.id}">${ico(r.sport)}<span><b>${r.titre || nomSport(r.sport)}</b><small>${ligneRes(r) || 'Séance libre'}</small></span>${pastille(r.statut)}</button>`)}
    ${!t.length && !x.libres.length ? html`<p class="vide">${prog ? 'Repos' : 'Rien de prévu'}</p>` : ''}</div></li>`;
}

/* ---------- Performances ---------- */
const COMPAR = ['seances', 'taux', 'dureeSec', 'distanceM', 'pompesSerie', 'skiSec', 'pompesRep', 'tractionsSerie', 'tractionsRep', 'gainageMaxSec', 'gainageSec', 'allure', 'fcMoy', 'fcMax', 'fcRepos', 'vo2'];
const SUIVI = ['pompesSerie', 'pompesRep', 'tractionsSerie', 'tractionsRep', 'gainageMaxSec', 'gainageSec', 'distanceSortie', 'dureeSortie', 'temps5kmSec', 'allure', 'skiSec', 'fcMoy', 'fcMax', 'fcRepos', 'vo2', 'poidsKg'];
const signe = v => v > 0 ? '+' : v < 0 ? '−' : '';
function deltaTxt(k, d) {
  if (!d) return '–';
  if (k === 'taux') return d.abs === 0 ? '=' : signe(d.abs) + CARNET.nb(Math.abs(d.abs)) + ' pts';
  if (d.abs === 0) return '=';
  const a = Math.abs(d.abs), t = k === 'allure' ? Math.round(a) + ' s/km' : ['dureeSec', 'skiSec', 'gainageSec', 'gainageMaxSec'].includes(k) ? CARNET.duree(a) : M[k].f(a);
  return html`${signe(d.abs)}${t}${d.rel !== null ? html`<small>${signe(d.rel)}${CARNET.nb(Math.abs(d.rel))} %</small>` : ''}`;
}
function vuePerformances() {
  const l = semaine, c = CARNET.comparer(etat, l, jour, memesJours);
  const val = (k, v) => v === null || v === undefined ? '–' : k === 'taux' ? CARNET.nb(v) + ' %' : M[k].f(v);
  const lignes = COMPAR.filter(k => c.a[k] !== null || c.b[k] !== null);
  const ligne = k => html`<tr><th scope="row">${k === 'taux' ? 'Régularité' : k === 'fcMoy' ? 'FC moyenne en activité' : M[k].nom}</th><td><b>${val(k, c.a[k])}</b></td><td>${val(k, c.b[k])}</td><td>${deltaTxt(k, c.delta(k))}</td></tr>`;
  const table = r => html`<table><thead><tr><th></th><th>S${semaineISO(l).n}</th><th>S${semaineISO(plus(l, -7)).n}</th><th>Écart</th></tr></thead><tbody>${r.map(ligne)}</tbody></table>`;
  const recs = Object.keys(M).filter(k => M[k].record).map(k => [k, CARNET.record(etat, k)]).filter(x => x[1]);
  const courses = Object.entries(CARNET.TYPES.course).map(([t, n]) => [n, etat.resultats.filter(r => r.sport === 'course' && CARNET.realise(r) && CARNET.typeDe(r) === t)]).filter(x => x[1].length);
  return html`<header class="tete"><div class="titre"><h1>Performances</h1>${btn('mesure', html`${ico('plus')}Mesure`)}</div></header><div class="page">
    <section class="bloc"><div class="semnav petit"><button class="rond" data-a="sem" data-n="-7" aria-label="Semaine précédente">${ico('gauche')}</button><h2>Semaine ${semaineISO(l).n} face à la précédente</h2><button class="rond" data-a="sem" data-n="7" aria-label="Semaine suivante" ${brut(l >= lundiDe(jour) ? 'disabled' : '')}>${ico('droite')}</button></div>
      ${c.enCours ? html`<label class="bascule"><span>Semaine en cours. Comparer les ${c.jours} premiers jours</span><input type="checkbox" data-c="memesJours" ${brut(memesJours ? 'checked' : '')}></label>` : ''}
      ${lignes.length ? html`${table(lignes.slice(0, 5))}${lignes.length > 5 ? html`<details><summary>Toutes les mesures</summary>${table(lignes.slice(5))}<p class="aide">Distance : hors ski, vélo et natation. FC : à lire avec le contexte. Un écart seul ne permet pas de conclure.</p></details>` : ''}` : html`<p class="aide">Aucune donnée sur ces deux semaines.</p>`}</section>
    <section class="bloc"><h2>Évolution</h2><label class="champ"><span class="cache">Mesure suivie</span><select data-c="metrique" id="metrique">${SUIVI.map(k => html`<option value="${k}" ${brut(k === metrique ? 'selected' : '')}>${M[k].nom}</option>`)}</select></label>
      <div class="segments">${[[7, '7 jours'], [30, '30 jours'], [0, 'Depuis le début']].map(([n, t]) => html`<button data-a="periode" data-n="${n}" aria-pressed="${String(periode === n)}">${t}</button>`)}</div>${graphe()}</section>
    ${recs.length ? html`<section class="bloc"><h2>Records</h2><div class="records">${recs.map(([k, r]) => html`<div>${ico('etoile')}<b>${M[k].f(r.v)}</b><span>${M[k].nom.replace(', meilleure série', '').replace(', plus long maintien', '')}</span><small>${CARNET.dateCourte(r.date)}</small></div>`)}</div></section>` : ''}
    ${courses.length ? html`<section class="bloc"><h2>Courses</h2>${courses.map(([n, r], i) => html`<details ${brut(i ? '' : 'open')}><summary>${n}<small>${pl(r.length, 'sortie')}</small></summary>${r.sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 8).map(x => html`<div class="course"><b>${CARNET.dateCourte(x.date)}</b><span>${ligneRes(x)}</span>${x.difficulte || x.note ? html`<small>${[x.difficulte && 'Difficulté ' + x.difficulte + '/5', x.note].filter(Boolean).join(' · ')}</small>` : ''}</div>`)}</details>`)}<p class="aide">Parcours, chaleur, vent et fatigue influencent l’allure et la FC.</p></section>` : ''}
    ${etat.programmes.length ? html`<section class="bloc"><h2>Commentaires du coach</h2>${etat.programmes.slice().reverse().map(p => html`<details><summary>Semaine ${semaineISO(p.lundi).n}<small>${p.coach.priorite}</small></summary><p class="mot">${p.coach.commentaire}</p><p class="aide">${p.bilanSource ? 'Analyse de la semaine ' + Number(p.bilanSource.slice(-2)) + '. ' : ''}Ajustement : ${p.coach.ajustement}</p></details>`)}</section>` : ''}
  </div>`;
}
const REGLE_5KM = 'Moyenne des courses libres de 5 à 9,99 km sur 28 jours glissants.';
function graphe() {
  const tous = CARNET.serie(etat, metrique).filter(p => p.date <= jour), debut = periode ? plus(jour, 1 - periode) : tous[0]?.date, pts = tous.filter(p => p.date >= debut), m = M[metrique];
  if (!pts.length) return html`<div class="sansdonnee"><p>${tous.length ? 'Aucune valeur sur cette période.' : 'Pas encore de valeur.'}</p>${tous.length ? html`<small>Dernière : ${m.f(tous.at(-1).v)}, le ${CARNET.dateCourte(tous.at(-1).date)}</small>` : ''}</div>`;
  const W = 340, H = 180, g = 44, dr = 14, h = 14, b = 26, rec = CARNET.record(etat, metrique);
  let lo = Math.min(...pts.map(p => p.v)), hi = Math.max(...pts.map(p => p.v)); const mar = (hi - lo) * .15 || hi * .1 || 1; lo = Math.max(0, lo - mar); hi += mar;
  const x0 = debut, nj = Math.max(1, ecart(x0, jour)), X = d => g + ecart(x0, d) / nj * (W - g - dr), Y = v => h + (hi - v) / (hi - lo) * (H - h - b);
  const conv = { distanceSortie: 1000, dureeSortie: 60, skiSec: 60, allure: 60, temps5kmSec: 60 }[metrique] || 1, brutPas = (hi - lo) / conv / 3, p10 = 10 ** Math.floor(Math.log10(brutPas)), pas = [1, 2, 5, 10].map(k => k * p10).find(k => k >= brutPas) * conv;
  const grad = []; for (let v = Math.ceil(lo / pas) * pas; v <= hi + 1e-9; v += pas) grad.push(v);
  const axe = v => ['allure', 'temps5kmSec'].includes(metrique) ? CARNET.horloge(v) : CARNET.nb(v / conv, pas / conv < 1 ? 1 : 0);
  const u = { distanceSortie: 'km', dureeSortie: 'min', skiSec: 'min', allure: 'min/km', temps5kmSec: 'min' }[metrique] || m.unite, dern = pts.at(-1);
  const lire = p => m.f(p.v) + '|' + maj(CARNET.dateLongue(p.date)) + (rec && p.i === rec.i && p.date === rec.date ? ' · record' : '');
  return html`<div class="lecture" aria-live="polite"><b>${m.f(dern.v)}</b><span>${lire(dern).split('|')[1]}</span></div>
  <svg class="graphe" viewBox="0 0 ${W} ${H}" role="img" aria-label="${m.nom}, ${pl(pts.length, 'valeur')}. Le détail figure sous le graphique.">
    ${grad.map(v => html`<line class="grille" x1="${g}" x2="${W - dr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${g - 7}" y="${Y(v) + 4}" text-anchor="end">${axe(v)}</text>`)}
    <text x="${g}" y="${H - 6}">${CARNET.dateCourte(x0)}</text>${ecart(x0, jour) ? html`<text x="${W - dr}" y="${H - 6}" text-anchor="end">${CARNET.dateCourte(jour)}</text>` : ''}
    ${pts.length > 1 ? html`<polyline class="trait" points="${pts.map(p => X(p.date).toFixed(1) + ',' + Y(p.v).toFixed(1)).join(' ')}"/>` : ''}
    ${pts.map(p => html`<circle class="pt ${rec && p.i === rec.i && p.date === rec.date ? 'or' : ''} ${p === dern ? 'sel' : ''}" cx="${X(p.date).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="5" data-l="${lire(p)}"/>`)}</svg>
  <p class="aide">${u ? 'En ' + u.replace(/\.$/, '') + '. ' : ''}${pts.length === 1 ? 'Une seule valeur ne montre pas une tendance.' : m.inverse || metrique === 'temps5kmSec' ? 'Plus la courbe descend, plus tu es rapide.' : ''}${metrique === 'temps5kmSec' ? ' ' + REGLE_5KM : ''}</p>
  <details><summary>Voir les valeurs<small>${pts.length}</small></summary>${pts.slice().reverse().map(p => html`<div class="valeur"><span>${CARNET.dateAn(p.date)}</span><b>${m.f(p.v)}</b></div>`)}</details>
  ${['fcRepos', 'vo2', 'poidsKg'].includes(metrique) ? btn('mesures', 'Corriger une mesure', 'large') : ''}`;
}

/* ---------- Objectifs ---------- */
function vueObjectifs() {
  const g = etat.reglages, fin = g.echeance || plus(jour, 84), tot = ecart(g.debut, fin), fait = ecart(g.debut, jour), pct = tot > 0 ? Math.min(100, Math.max(0, fait / tot * 100)) : 100;
  const premier = [lundiDe(g.debut), ...etat.programmes.map(p => p.lundi)].sort()[0], sems = []; for (let l = premier; l <= fin && sems.length < 60; l = plus(l, 7)) sems.push(l);
  const plan = CARNET.seancesPlan(etat).filter(s => !s.repos && s.lundi <= jour), regs = sems.filter(l => l <= jour).map(l => CARNET.regularite(etat, l)).filter(r => r.total);
  const gagnees = plan.filter(s => s.res?.statut === 'faite').length, part = plan.filter(s => s.res?.statut === 'partielle').length;
  const passe = plan.filter(s => s.lundi < lundiDe(jour)), taux = passe.length ? passe.filter(s => s.res?.statut === 'faite').length / passe.length * 100 : null;
  return html`<header class="tete"><div class="titre"><h1>Objectifs</h1>${btn('cible', html`${ico('plus')}Objectif`, '', { m: '' })}</div></header><div class="page">
    ${g.echeance ? '' : html`<section class="bloc"><h2>Le temps</h2><p>Aucune échéance pour l’instant.</p>${btn('echeance', 'Choisir l’échéance')}</section>`}${!g.echeance ? '' : html`<section class="bloc"><h2>Le temps</h2><div class="obj"><div><span>${CARNET.dateCourte(g.debut)}</span><b>${Math.round(pct)} % écoulé</b><span>${CARNET.dateCourte(g.echeance)}</span></div>${barre(pct)}</div><p class="aide">${CARNET.decompte(g.echeance, jour).texte}${g.provisoire ? ', date provisoire' : ''}. Le temps écoulé ne mesure pas ta préparation.</p></section>`}
    <section class="bloc"><h2>La régularité</h2><p class="grandchiffre"><b>${gagnees}</b> ${gagnees > 1 ? 'plumes gagnées' : 'plume gagnée'}<small>${part ? pl(part, 'séance partielle').replace('séance partielles', 'séances partielles') + '. ' : ''}Une plume gagnée ne se perd pas.</small></p>
      <div class="chemin">${sems.map(l => { const p = plumesDe(l); return html`<button data-a="semaine" data-l="${l}" class="${l === lundiDe(jour) ? 'auj' : ''}" aria-label="Semaine ${semaineISO(l).n}, ${CARNET.regularite(etat, l).texte}">${(p.length ? p : ['attente']).slice(0, 9).reverse().map(e => brut(`<i class="${e}"></i>`))}<small>${semaineISO(l).n}</small></button>`; })}</div>
      ${taux !== null ? html`<p class="aide">${CARNET.nb(taux)} % des séances prévues terminées sur les semaines closes.</p>` : html`<p class="aide">Ton chemin se remplira semaine après semaine.</p>`}</section>
    <h2 class="inter">Les performances</h2>
    ${etat.cibles.length ? etat.cibles.map(carteCible) : html`<section class="bloc"><p>Aucun objectif chiffré. Ajoute le premier quand tu connais ton point de départ.</p></section>`}
    <p class="aide centre">Ces objectifs sont personnels. Ils ne constituent pas un score d’aptitude.</p></div>`;
}
function carteCible(c) {
  const s = CARNET.suiviCible(etat, c, jour), m = M[c.metrique], a = s.actuel, ec = a ? Math.abs(c.cible - a.v) : null;
  return html`<section class="bloc cible"><div class="titre"><h2>${m.nom}${m.hebdo ? ' par semaine' : ''}</h2><button class="rond" data-a="cible" data-m="${c.metrique}" aria-label="Modifier l’objectif ${m.nom}">${ico('crayon')}</button></div>
    <div class="trois"><div><small>Départ</small><b class="${c.depart === null ? 'sans' : ''}">${c.depart === null ? 'À renseigner' : m.f(c.depart)}</b><small>${CARNET.dateCourte(c.dateDepart)}</small></div><div class="act"><small>Actuel</small><b class="${a ? '' : 'sans'}">${a ? m.f(a.v) : 'À renseigner'}</b><small>${a ? CARNET.dateCourte(a.date) : ''}</small></div><div><small>Cible</small><b>${m.f(c.cible)}</b><small>${c.sens === 'hausse' ? 'à la hausse' : 'à la baisse'}</small></div></div>
    ${barre(s.barre, s.pct >= 100 ? 'ok' : '')}${c.metrique === 'temps5kmSec' ? html`<p class="aide">${a ? s.ancien ? 'Aucune course retenue depuis 28 jours : dernière valeur connue.' : 'Moyenne sur ' + pl(a.n, 'course') + ' libre' + (a.n > 1 ? 's' : '') + ' de 5 à 9,99 km, 28 derniers jours.' : REGLE_5KM}</p>` : ''}<p class="aide">${!a ? 'Pas encore de valeur.' : c.depart === null ? 'Ajoute ton point de départ pour suivre le chemin parcouru.' : s.pct === null ? s.etat + '.' : s.pct >= 100 ? 'Cible atteinte (' + CARNET.nb(s.pct) + ' %).' : CARNET.nb(s.pct) + ' % du chemin, encore ' + m.f(ec).replace(/\.$/, '') + '.'}${a ? ' Tendance : ' + s.tendance.toLowerCase() + '.' : ''}</p></section>`;
}

/* ---------- Rendu ---------- */
const VUES = { accueil: vueAccueil, programme: vueProgramme, performances: vuePerformances, objectifs: vueObjectifs };
const NOMS = { accueil: 'Accueil', programme: 'Programme', performances: 'Performances', objectifs: 'Objectifs' };
function rendre() {
  if (!etat) return bienvenue();
  document.documentElement.classList.toggle('calme', !etat.reglages.animations);
  const ouverts = $$('#vue details').map(d => d.open), y = scrollY;
  $('#vue').innerHTML = esc(html`${mode === 'demo' ? html`<div class="demo"><span>${APERCU ? 'Aperçu, données fictives. N’y note rien de personnel.' : 'Démo, données fictives'}</span>${APERCU ? '' : html`<button data-a="quitterDemo">Ma base personnelle</button>`}</div>` : ''}${!DB.durable && !APERCU ? html`<div class="demo"><span>Stockage bloqué par ce navigateur : rien ne sera conservé après fermeture.</span></div>` : ''}${VUES[onglet]()}`);
  $$('#vue details').forEach((d, i) => { if (ouverts.length && i in ouverts && rendre.meme === onglet) d.open = ouverts[i]; });
  $('#nav').hidden = false;
  $('#nav').innerHTML = esc(Object.keys(VUES).map(k => html`<button data-a="onglet" data-o="${k}" aria-current="${k === onglet ? 'page' : 'false'}">${ico(k)}<span>${NOMS[k]}</span></button>`));
  if (rendre.meme === onglet) scrollTo(0, y); else scrollTo(0, 0);
  rendre.meme = onglet;
}
function bienvenue() {
  $('#nav').hidden = true;
  $('#vue').innerHTML = esc(html`<div class="bienvenue">${brut(CARTE.fond)}${brut(coq(['faite', 'faite', 'faite', 'faite', 'faite', 'faite']))}<h1>Panache</h1><p>Une séance prévue, une plume. Semaine après semaine, le plumage se remplit jusqu’au jour J.</p>${btn('demarrer', 'Découvrir avec la démo', 'fort', { m: 'demo' })}${btn('demarrer', 'Commencer avec ma base vide', 'large', { m: 'perso' })}<small>Démo et données personnelles sont enregistrées séparément. Rien ne quitte ton téléphone sans ton action.</small></div>`);
}
let minToast;
function toast(t, annuler) {
  const z = $('#toast'); z.innerHTML = esc(html`<span>${t}</span>${annuler ? html`<button>Annuler</button>` : ''}`); z.hidden = false;
  if (z.showPopover) { try { z.hidePopover(); } catch {} z.showPopover(); }
  if (annuler) $('button', z).onclick = () => { masquer(); annuler(); };
  const masquer = () => { z.hidden = true; try { z.hidePopover?.(); } catch {} };
  clearTimeout(minToast); minToast = setTimeout(masquer, annuler ? 7000 : 4000);
}
/* Modifie puis propose d'annuler */
async function avecAnnulation(texte, fn) { const avant = structuredClone(etat), m = mode; await modifier(fn); const apres = etat; toast(texte, () => { if (etat === apres && mode === m) modifier(() => avant); else toast('Une autre modification a suivi : annulation impossible.'); }); }

/* ---------- Feuilles ---------- */
const feuille = $('#feuille'); let apresFermeture = null, envoi = null;
function ouvrir(titre, corps, o = {}) {
  const f = apresFermeture; apresFermeture = null; f?.();
  $('#feuille-titre').textContent = titre; $('#feuille-corps').innerHTML = esc(corps); feuille.className = o.classe || '';
  apresFermeture = o.fin || null; envoi = o.envoi || null;
  if (!feuille.open) feuille.showModal();
  $('#feuille-defile').scrollTop = 0; o.pret?.($('#feuille-corps'));
}
const fermer = () => feuille.open && feuille.close();
feuille.addEventListener('close', () => { const f = apresFermeture; apresFermeture = null; envoi = null; f?.(); });
feuille.addEventListener('click', e => { if (e.target === feuille) fermer(); });
$('#feuille-form').addEventListener('submit', async e => {
  e.preventDefault(); if (!envoi || envoi.occupe) return;
  const f = envoi, erreurs = $('#erreurs'); f.occupe = true;
  try {
    const m = await f(Object.fromEntries(new FormData(e.target)), e.target);
    if (m?.length && erreurs) { erreurs.innerHTML = esc(m.map(x => html`<p>${x}</p>`)); erreurs.scrollIntoView({ block: 'nearest' }); }
  } catch { /* déjà signalé */ } finally { f.occupe = false; }
});
const ERR = html`<div id="erreurs" role="alert"></div>`;
const champ = (n, t, v, o = {}) => html`<label class="champ"><span>${t}</span>${o.zone ? html`<textarea name="${n}" id="c-${n}" rows="${o.zone}" ${brut(o.long ? '' : 'maxlength="2000"')} placeholder="${o.ph || ''}">${v ?? ''}</textarea>` : html`<input name="${n}" id="c-${n}" type="${o.type || 'text'}" inputmode="${o.im || 'text'}" value="${v ?? ''}" placeholder="${o.ph || ''}" maxlength="200" autocomplete="off" ${brut(o.requis ? 'required' : '')}>`}</label>`;
const choix = (n, opts, v, c = '') => html`<div class="choix ${c}" role="radiogroup">${opts.map(([k, t]) => html`<label><input type="radio" name="${n}" value="${k}" ${brut(String(k) === String(v) ? 'checked' : '')}><span>${t}</span></label>`)}</div>`;
const ok = t => html`<button class="btn fort" type="submit">${t}</button>`;
const virgule = v => v === null || v === undefined ? '' : String(v).replace('.', ',');

function trouver(id) { return CARNET.seancesPlan(etat).find(s => s.id === id) || (l => l && { ...l, locale: true, res: etat.resultats.find(r => r.id === l.resId) || null })(etat.locales.find(l => l.id === id)); }

/* --- Séance : étapes, chrono, pause et reprise --- */
let battement = null, veille = null;
const temps = p => p ? p.acc + (p.depuis ? (Date.now() - p.depuis) / 1000 : 0) : 0;
async function garderAllume(on) { try { if (on) veille ??= await navigator.wakeLock?.request('screen'); else { await veille?.release(); veille = null; } } catch { veille = null; } }
function feuilleSeance(id, courte) {
  const s = trouver(id); if (!s) return;
  const p = etat.progressions[id], c = courte ?? p?.courte ?? false, st = statutDe(s), etapes = c && s.court ? [s.court] : s.etapes || [];
  const coches = p && !!p.courte === !!c ? p.coches : [];
  const actif = st === 'prevue';
  const corps = html`<p class="meta">${ico(s.sport === 'repos' ? 'lune' : s.sport)}${nomSport(s.sport === 'repos' ? 'Repos' : s.sport)} · ${CARNET.dateLongue(s.date)}${c ? ' · 10 min' : s.dureeSec ? ' · ' + CARNET.duree(s.dureeSec) : ''}</p>
    ${s.initial && (s.initial.date !== s.date || s.initial.titre !== s.titre || s.initial.dureeSec !== s.dureeSec) ? html`<p class="aide">Plan initial : ${s.initial.titre}, ${CARNET.dateLongue(s.initial.date)}${s.initial.dureeSec ? ', ' + CARNET.duree(s.initial.dureeSec) : ''}.</p>` : ''}
    ${s.res ? html`<div class="resume-res">${pastille(st)}${detailRes(s.res)}</div>` : ''}
    ${actif && s.court ? html`<div class="segments"><button type="button" data-a="version" data-id="${id}" data-c="0" aria-pressed="${String(!c)}">Séance complète</button><button type="button" data-a="version" data-id="${id}" data-c="1" aria-pressed="${String(!!c)}">10 min</button></div>` : ''}
    ${etapes.length ? html`<ol class="etapes">${etapes.map((e, i) => actif ? html`<li><label><input type="checkbox" data-c="etape" data-id="${id}" data-i="${i}" data-courte="${c ? 1 : ''}" ${brut(coches.includes(i) ? 'checked' : '')}><span>${e}</span></label></li>` : html`<li><p>${e}</p></li>`)}</ol>` : ''}
    ${actif ? html`<div class="chrono"><div><b id="chrono">${CARNET.horloge(temps(p))}</b><small id="recup">Chronomètre facultatif</small></div>${btn('chrono', p?.depuis ? 'Pause' : temps(p) ? 'Reprendre' : 'Démarrer', '', { id, c: c ? 1 : '' })}</div>
      <div class="recups"><span>Récupération</span>${[30, 60, 90].map(n => html`<button type="button" data-a="recup" data-n="${n}">${n} s</button>`)}</div>
      ${btn('finir', 'Terminer la séance', 'fort', { id, c: c ? 1 : '' })}` : ''}
    ${s.res ? html`<div class="duo">${btn('corrigerRes', 'Corriger la saisie', '', { id: s.res.id })}${btn('annulerRes', 'Annuler la saisie', '', { id: s.res.id })}</div>` : html`<div class="trio">${s.repos ? btn('finRepos', 'Rétablir', '', { id }) : btn('deplacer', 'Déplacer', '', { id })}${btn('corriger', 'Corriger', '', { id })}${s.locale ? btn('retirer', 'Retirer', '', { id }) : s.repos ? '' : btn('repos', 'En repos', '', { id })}</div>`}`;
  let finRecup = 0; feuilleSeance.recup = n => { finRecup = Date.now() + n * 1000; tic(); };
  const tic = () => { const z = $('#chrono'); if (!z) return; z.textContent = CARNET.horloge(temps(etat.progressions[id])); if (finRecup) { const r = Math.ceil((finRecup - Date.now()) / 1000); $('#recup').textContent = r > 0 ? 'Récupération : ' + r + ' s' : 'C’est reparti'; $('#recup').classList.toggle('actif', true); if (r <= -5) { finRecup = 0; $('#recup').textContent = 'Chronomètre facultatif'; $('#recup').classList.remove('actif'); } } };
  ouvrir(s.titre, corps, { fin: () => { clearInterval(battement); garderAllume(false); } });
  clearInterval(battement); if (actif) battement = setInterval(tic, 250); if (p?.depuis) garderAllume(true);
}

/* --- Saisie d'un résultat --- */
/* Champs par sport : obligatoires affichés, facultatifs sous « Ajouter des détails ». La date et la durée sont communes. */
const SAISIE = { course: { oblig: ['distance'] }, football: {}, renforcement: { series: true }, mobilite: {}, marche: { oblig: ['distance'], facul: ['denivele'] }, natation: { oblig: ['distance'], facul: ['crawl', 'brasse'] }, ski: { facul: ['denivele'] }, velo: { oblig: ['distance'], facul: ['denivele'] }, autre: { facul: ['distance', 'denivele'] } };
function feuilleResultat({ s = null, r = null, libre = null, courte = false }) {
  const base = r || {}, sport = r?.sport || s?.sport || libre.sport, p = s && etat.progressions[s.id], chr = temps(p) >= 60 ? Math.round(temps(p)) : null;
  const d0 = r ? r.dureeSec : chr || (courte ? 600 : s ? s.dureeSec : null), ex = n => (base.exercices || []).find(e => e.nom === n)?.series.join(' ') || '';
  const conf = SAISIE[sport] || SAISIE.autre, oblig = conf.oblig || [], facul = conf.facul || [], types = CARNET.TYPES[sport], metres = sport === 'natation', EXOS = [['pompes', 'rep'], ['tractions', 'rep'], ['gainage', 'sec']];
  // Le choix faite / partielle / pas cette fois ne concerne que les séances du programme, où il fait gagner les plumes.
  const auPlan = r ? !!r.seanceId || r.statut !== 'faite' : !!s && !s.locale;
  const CH = {
    distance: () => metres ? champ('distance', 'Distance en mètres', base.distanceM, { im: 'numeric', ph: '1000' }) : champ('distance', 'Distance en km', base.distanceM ? virgule(base.distanceM / 1000) : '', { im: 'decimal', ph: '5,2' }),
    denivele: () => champ('denivele', 'Dénivelé en mètres', base.deniveleM, { im: 'numeric', ph: '250' }),
    crawl: () => champ('crawl', 'Crawl en mètres', base.crawlM, { im: 'numeric', ph: '600' }), brasse: () => champ('brasse', 'Brasse en mètres', base.brasseM, { im: 'numeric', ph: '400' })
  };
  const date = r ? r.date : s ? (s.date > jour ? jour : s.date) : libre.date;
  const type0 = r ? CARNET.typeDe(r) || '' : sport === 'course' && /fractionn/i.test(s?.titre || '') ? 'fractionne' : types && Object.keys(types)[0];
  ouvrir(r ? 'Corriger la saisie' : s?.titre || nomSport(sport), html`
    ${libre ? html`<p class="meta">${ico(sport)}${maj(CARNET.dateLongue(date))}</p><input type="hidden" name="date" value="${date}">` : ''}
    ${auPlan ? choix('statut', [['faite', 'Faite'], ['partielle', 'Partielle'], ['manquee', 'Pas cette fois']], base.statut || 'faite') : html`<input type="hidden" name="statut" value="faite">`}
    ${libre ? '' : champ('date', 'Date', date, { type: 'date', requis: true })}
    <div class="realise">${types ? html`<fieldset><legend>Type</legend>${choix('type', Object.entries(types), type0)}</fieldset>` : ''}
      <div class="deux">${champ('duree', 'Durée (min ou mm:ss)', d0 ? d0 % 60 ? CARNET.horloge(d0) : d0 / 60 : '', { ph: '30 ou 28:30' })}${oblig.map(k => CH[k]())}</div>
      ${conf.series ? html`<div class="deux">${champ('pompes', 'Pompes par série', ex('pompes'), { ph: '8 6 5' })}${champ('tractions', 'Tractions par série', ex('tractions'), { ph: '2 1 1' })}${champ('gainage', 'Gainage par série, en secondes', ex('gainage'), { ph: '45 40 30' })}</div><p class="aide">Un seul exercice suffit. Laisse vide ce que tu n’as pas fait.</p>` : ''}</div>
    ${ERR}${ok('Enregistrer')}
    <details ${brut(r ? 'open' : '')}><summary>Ajouter des détails<small>facultatif</small></summary><div class="realise">
      ${facul.length ? html`<div class="deux">${facul.map(k => CH[k]())}</div>` : ''}
      <div class="deux">${champ('fcMoy', 'FC moyenne', base.fcMoy, { im: 'numeric', ph: 'bpm' })}${champ('fcMax', 'FC maximale', base.fcMax, { im: 'numeric', ph: 'bpm' })}</div>
      <fieldset><legend>Difficulté ressentie</legend>${choix('difficulte', [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], base.difficulte || '', 'notes')}<small>1 très facile, 5 très dur</small></fieldset></div>
      ${champ('note', 'Contexte', base.note, { zone: 2, ph: 'Terrain, météo, sensations…' })}${champ('douleur', 'Douleur éventuelle', base.douleur, { ph: 'Zone et intensité' })}
    </details>`, {
    pret(z) {
      if (!auPlan) return z.classList.remove('manquee');
      const du = $('[name=duree]', z), init = du.value;
      const maj = () => { const st = $('[name=statut]:checked', z).value; z.classList.toggle('manquee', st === 'manquee'); if (!r && !chr) { if (st === 'partielle' && du.value === init) du.value = ''; if (st === 'faite' && !du.value) du.value = init; } };
      $$('[name=statut]', z).forEach(x => x.onchange = maj); maj();
    },
    async envoi(f) {
      const e = [], num = (k, n) => { const v = CARNET.lireNombre(f[k]); if (Number.isNaN(v)) e.push(n + ' : nombre attendu, par exemple 5,2.'); return v || null; };
      const fait = f.statut !== 'manquee';
      // Une correction part de l'ancienne saisie : ce que le formulaire n'affiche plus (ancien protocole, exercices notés avec une course…) est conservé.
      const x = { ...(r && fait ? r : {}), id: r?.id || uid('R'), seanceId: r ? r.seanceId : s && !s.locale ? s.id : null, date: f.date, sport, statut: f.statut };
      if (r?.titre || s?.locale) x.titre = r?.titre || s.titre;
      // Un champ obligatoire absent d'une ancienne saisie ne bloque pas sa correction.
      const manque = (v, avant, n) => { if (!v && !e.length && (!r || r.statut === 'manquee' || avant)) e.push(n); };
      if (fait) {
        x.dureeSec = CARNET.lireDuree(f.duree); if (Number.isNaN(x.dureeSec)) e.push('Durée : écris 30, 28:30 ou 1:02:30.'); x.dureeSec ||= null; manque(x.dureeSec, r?.dureeSec, 'Indique la durée.');
        if (f.distance !== undefined) { const v = num('distance', 'Distance'); if (metres && v && v < 25) e.push('Distance : écris-la en mètres, par exemple 1000.'); x.distanceM = v ? Math.round(metres ? v : v * 1000) : null; if (oblig.includes('distance')) manque(x.distanceM, r?.distanceM, 'Indique la distance.'); }
        for (const [k, c, n] of [['denivele', 'deniveleM', 'Dénivelé'], ['crawl', 'crawlM', 'Crawl'], ['brasse', 'brasseM', 'Brasse']]) if (f[k] !== undefined) { const v = num(k, n); x[c] = v && Math.round(v); }
        if (types) { x.type = f.type || null; if (!x.type && !r) e.push('Choisis le type.'); }
        x.fcMoy = num('fcMoy', 'FC moyenne'); x.fcMax = num('fcMax', 'FC maximale'); x.difficulte = f.difficulte ? Number(f.difficulte) : null;
        if (conf.series) {
          x.exercices = (base.exercices || []).filter(y => !EXOS.some(([k]) => k === y.nom));
          for (const [k, u] of EXOS) { const v = CARNET.lireSeries(f[k]); if (v === null) e.push(maj(k) + ' : sépare les séries par un espace, par exemple 8 6 5.'); else if (v.length) x.exercices.push({ nom: k, series: v, unite: u }); }
          manque(x.exercices.length, r?.exercices?.length, 'Indique au moins un exercice : pompes, tractions ou gainage.');
        } else x.exercices = base.exercices || [];
        if (courte || r?.courte) x.courte = true;
      } else x.exercices = [];
      x.note = f.note.trim() || null; x.douleur = f.douleur.trim() || null;
      if (!e.length) e.push(...CARNET.validerResultat(x)); if (f.date > jour) e.push('La date est dans le futur.'); if (e.length) return e;
      for (const k in x) if ((x[k] === null || x[k] === undefined) && k !== 'seanceId') delete x[k];
      const avantRec = Object.keys(M).filter(k => M[k].record).map(k => [k, CARNET.record(etat, k)]);
      await modifier(n => {
        n.resultats = n.resultats.filter(y => y.id !== x.id && (!x.seanceId || y.seanceId !== x.seanceId)); n.resultats.push(x);
        if (s) { delete n.progressions[s.id]; if (s.locale) n.locales.find(l => l.id === s.id).resId = x.id; }
      });
      if (r || x.statut === 'manquee') { fermer(); return void toast(r ? 'Saisie corrigée.' : 'C’est noté. On reprend à la prochaine.'); }
      recompense(x, avantRec.filter(([k, a]) => { const b = CARNET.record(etat, k); return a && b && b.r?.id === x.id && b.v !== a.v; }).map(([k]) => k));
    }
  });
}
function recompense(x, records) {
  const s = x.seanceId && CARNET.seancesPlan(etat).find(y => y.id === x.seanceId), l = s ? s.lundi : lundiDe(x.date), p = plumesDe(l), reg = CARNET.regularite(etat, l), nf = s ? x.statut === 'faite' ? reg.faites - 1 : reg.faites + reg.partielles - 1 : -1;
  const complet = s && reg.total && reg.faites === reg.total;
  ouvrir('', html`<div class="fete">${brut(coq(p.length ? p : Array(5).fill('vide'), { neuve: nf }))}<h2>${complet ? 'Plumage complet !' : x.statut === 'partielle' ? 'Créneau tenu' : s ? 'Une plume de plus' : 'Activité ajoutée'}</h2>
    <p>${s ? reg.faites + ' sur ' + reg.total + ' cette semaine' + (x.statut === 'partielle' ? '. Le travail réalisé compte dans ton volume.' : complet ? '. Toutes les séances prévues sont faites.' : '.') : 'Elle compte dans ton volume de la semaine.'}</p>
    ${records.map(k => html`<p class="record">${ico('etoile')}Record : ${M[k].nom.toLowerCase()}, ${M[k].f(CARNET.record(etat, k).v)}</p>`)}${btn('fermer', 'Continuer', 'fort')}</div>`, { classe: 'celebration' });
}

/* --- Échanges de fichiers --- */
const lireFichier = f => f.size > 20e6 ? Promise.reject() : f.text();
function donner(nom, objet) {
  const t = JSON.stringify(objet, null, 2), f = new File([t], nom, { type: 'application/json' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f], title: nom }).then(() => true, e => e.name === 'AbortError' ? false : telecharger());
  return Promise.resolve(telecharger());
  function telecharger() { const u = URL.createObjectURL(f), a = Object.assign(document.createElement('a'), { href: u, download: nom }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return true; }
}
async function copier(t, message = 'Copié. Colle-le dans la conversation avec Claude.') { try { await navigator.clipboard.writeText(t); toast(message); } catch { toast('Copie refusée par le navigateur. Utilise le fichier.'); } }
function feuilleLire(titre, intro, suite, exemples = '') {
  ouvrir(titre, html`<p>${intro}</p><label class="btn fort fichier">${ico('importer')}Choisir le fichier<input type="file" id="fichier" accept=".json,.txt,application/json,text/plain"></label>
    ${champ('colle', 'Ou coller le texte du fichier', '', { zone: 4, long: true, ph: '{ "version": 1, …' })}${ERR}<button class="btn large" type="submit">Vérifier le texte collé</button>${exemples}`, {
    pret(z) { $('#fichier', z).onchange = async e => { const f = e.target.files[0]; if (!f) return; try { montrer(suite(await lireFichier(f))); } catch { montrer(['Ce fichier ne peut pas être lu.']); } e.target.value = ''; }; },
    envoi: async f => suite(f.colle)
  });
  const montrer = m => { if (m?.length) $('#erreurs').innerHTML = esc(m.map(x => html`<p>${x}</p>`)); };
}
function verifierProgramme(texte) {
  const j = CARNET.lireJSON(texte); if (j.erreurs.length) return j.erreurs;
  const v = CARNET.validerProgramme(j.objet, etat.demo); if (v.erreurs.length) return v.erreurs;
  const p = v.programme, a = CARNET.analyserImport(etat, p);
  if (a.statut === 'conflit') return ['Conflit : ' + a.message, 'Rien n’a été modifié.'];
  const n = p.jours.reduce((x, d) => x + d.seances.length, 0);
  const L = { ajout: 'Ajoutée', modif: 'Modifiée', retrait: 'Retirée' };
  ouvrir('Vérifier avant d’importer', html`<h3 class="gros">Semaine ${semaineISO(p.lundi).n}, ${CARNET.dateCourte(p.lundi)} au ${CARNET.dateCourte(plus(p.lundi, 6))}</h3>
    <p class="aide">${pl(n, 'séance')}, révision ${p.revision}. ${a.statut === 'nouveau' ? 'Nouvelle semaine.' : a.statut === 'revision' ? 'Remplace la révision ' + a.ancien.revision + ', tes résultats sont conservés.' : 'Cette semaine est déjà importée à l’identique.'}</p>
    ${p.jours.some(j => j.anecdote) ? html`<p class="aide">${pl(p.jours.filter(j => j.anecdote).length, 'anecdote')} pour l’accueil.</p>` : ''}${a.infos.map(i => html`<p class="info">${i}</p>`)}
    ${a.diff ? html`<h3>Différences</h3><ul class="diff">${a.diff.length ? a.diff.map(d => html`<li><b>${L[d.t]}</b> ${d.s.titre}, ${CARNET.dateLongue(d.s.date)}${d.s.dureeSec ? ', ' + CARNET.duree(d.s.dureeSec) : ''}${d.v ? html`<small>Avant : ${d.v.titre}, ${CARNET.dateLongue(d.v.date)}${d.v.dureeSec ? ', ' + CARNET.duree(d.v.dureeSec) : ''}</small>` : ''}</li>`) : html`<li>Aucune séance modifiée.</li>`}</ul>` : ''}
    <ul class="apercu">${p.jours.map(d => html`<li><b>${CARNET.jourCourt(d.date)}</b><span>${d.seances.length ? d.seances.map(s => s.titre + (s.dureeSec ? ', ' + CARNET.duree(s.dureeSec) : '')).join(' + ') : 'Repos'}</span></li>`)}</ul>
    ${p.objectifs.length ? html`<p>${p.objectifs.map(o => M[o.metrique].nom + ' : ' + M[o.metrique].f(o.cible)).join(' · ')}</p>` : ''}${coach(p, 'Le mot du coach')}${ERR}
    ${a.statut === 'identique' ? btn('fermer', 'Fermer, rien à changer', 'fort') : ok(a.statut === 'nouveau' ? 'Importer cette semaine' : 'Appliquer la révision')}`, {
    async envoi() { try { await modifier(e => CARNET.appliquerImport(e, p)); } catch (e) { return [e.message]; } semaine = p.lundi; onglet = 'programme'; rendre(); fermer(); toast('Semaine ' + semaineISO(p.lundi).n + ' importée.'); }
  });
}
function feuilleBilan() {
  const b = etat.bilans.find(x => x.id === 'B-' + semaineISO(semaine).id) || {}, l = semaine, reg = CARNET.regularite(etat, l), v = CARNET.volume(etat, l, plus(l, 6));
  ouvrir('Bilan de la semaine ' + semaineISO(l).n, html`<div class="chiffres"><div><b>${reg.texte}</b><small>${reg.total ? 'terminées' : 'plan'}</small></div><div><b>${v.dureeSec ? CARNET.duree(v.dureeSec) : '–'}</b><small>activité</small></div><div><b>${v.distanceM ? M.distanceM.f(v.distanceM) : '–'}</b><small>distance</small></div></div>
    ${plus(l, 6) > jour ? html`<p class="info">La semaine n’est pas terminée. Tu peux quand même préparer le bilan.</p>` : ''}${reg.nonRenseignees && plus(l, 6) <= jour ? html`<p class="info">${pl(reg.nonRenseignees, 'séance')} sans saisie. Claude les lira comme non renseignées, pas comme des absences.</p>` : ''}
    <fieldset><legend>Fatigue</legend>${choix('fatigue', [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], b.fatigue || '', 'notes')}<small>1 en pleine forme, 5 épuisé</small></fieldset>
    ${champ('contraintes', 'Contraintes de la semaine à venir', b.contraintes, { zone: 2, ph: 'Déplacement, soirée prise…' })}${champ('note', 'Note pour Claude', b.note, { zone: 2 })}
    <label class="bascule"><span>Masquer mes notes</span><input type="checkbox" name="mn"></label><label class="bascule"><span>Masquer les douleurs notées</span><input type="checkbox" name="md"></label>${ERR}${ok('Voir le bilan')}`, {
    async envoi(f) {
      const ctx = { fatigue: Number(f.fatigue) || null, contraintes: f.contraintes.trim(), note: f.note.trim() }, id = 'B-' + semaineISO(l).id;
      await modifier(n => { n.bilans = n.bilans.filter(x => x.id !== id).concat({ id, lundi: l, ...ctx }); });
      const o = CARNET.creerBilan(etat, l, ctx, { masquerNotes: !!f.mn, masquerDouleurs: !!f.md }), t = JSON.stringify(o, null, 2);
      ouvrir(CARNET.nomBilan(l), html`<p>${pl(o.semaines.length, 'semaine')}, ${pl(o.semaines.reduce((a, x) => a + x.resultats.length, 0), 'résultat')}. ${f.mn ? 'Notes masquées. ' : ''}${f.md ? 'Douleurs masquées. ' : ''}Envoie ce bilan à Claude pour préparer la semaine ${semaineISO(plus(l, 7)).n}.</p><button type="button" class="btn fort" id="envoyer" ${brut(APERCU ? 'hidden' : '')}>${ico('exporter')}Enregistrer ou partager</button><button type="button" class="btn ${APERCU ? 'fort' : 'large'}" id="copier">Copier le texte</button><details><summary>Voir le contenu exact</summary><pre>${t}</pre></details>`, { pret(z) { $('#envoyer', z).onclick = () => donner(CARNET.nomBilan(l), o); $('#copier', z).onclick = () => copier(t); } });
    }
  });
}
function sauver() {
  if (APERCU) return copier(JSON.stringify(CARNET.creerSauvegarde(etat, new Date().toISOString())), 'Sauvegarde copiée. Tu peux la recoller avec « Restaurer ».');
  const quand = new Date().toISOString(), marque = structuredClone(etat); marque.sauvegardeLe = quand;
  donner('SAUVEGARDE_' + (etat.demo ? 'DEMO_' : '') + jour.replaceAll('-', '_') + '.json', CARNET.creerSauvegarde(marque, quand)).then(r => { if (r) modifier(n => { n.sauvegardeLe = quand; }).then(() => toast('Sauvegarde préparée. Garde-la dans Fichiers ou iCloud.')); });
}
function verifierSauvegarde(texte) {
  const j = CARNET.lireJSON(texte); if (j.erreurs.length) return j.erreurs;
  const v = CARNET.validerSauvegarde(j.objet, etat.demo); if (v.erreurs.length) return v.erreurs.concat('Rien n’a été modifié.');
  const n = v.etat, li = (t, k) => html`<tr><th scope="row">${t}</th><td>${etat[k].length}</td><td><b>${n[k].length}</b></td></tr>`;
  ouvrir('Vérifier avant de restaurer', html`<p>La sauvegarde${j.objet.creeLe && !isNaN(Date.parse(j.objet.creeLe)) ? ' du ' + CARNET.dateAn(CARNET.aujourdhui(Date.parse(j.objet.creeLe))) : ''} remplacera toute la base ${etat.demo ? 'de démo' : 'personnelle'} actuelle.</p><table><thead><tr><th></th><th>Actuel</th><th>Sauvegarde</th></tr></thead><tbody>${li('Semaines', 'programmes')}${li('Résultats', 'resultats')}${li('Mesures', 'mesures')}${li('Objectifs', 'cibles')}</tbody></table>${btn('sauver', 'Sauvegarder d’abord la base actuelle', 'large')}${ERR}${ok('Remplacer par la sauvegarde')}`, {
    async envoi() { await modifier(() => n); fermer(); toast('Base restaurée.'); }
  });
}

/* --- Autres feuilles --- */
function feuilleDeplacer(id) {
  const s = trouver(id);
  const jours = [['Aujourd’hui', jour], ['Demain', plus(jour, 1)], ['Après-demain', plus(jour, 2)]].filter(x => x[1] !== s.date);
  ouvrir('Déplacer', html`<p><b>${s.titre}</b>, ${s.initial ? 'prévue ' + CARNET.dateLongue(s.initial.date) : CARNET.dateLongue(s.date)}.</p><div class="puces">${jours.map(([t, d]) => html`<button type="button" data-a="mettreDate" data-d="${d}">${t}</button>`)}</div>${champ('date', 'Nouvelle date', s.date < jour ? jour : s.date, { type: 'date', requis: true })}<div id="impact" aria-live="polite"></div>${ERR}${ok('Déplacer la séance')}`, {
    pret(z) {
      const i = $('[name=date]', z), voir = () => { const d = i.value; if (!CARNET.estDate(d)) return; const x = CARNET.duJour(etat, d), la = [...x.plan, ...x.locales].filter(y => y.id !== id && statutDe(y) !== 'repos'), t = [];
        if (la.length) t.push('Ce jour-là, il y a déjà : ' + la.map(y => y.titre).join(', ') + '.');
        if (s.lundi && lundiDe(d) !== s.lundi) t.push('Changement de semaine : la séance reste comptée une seule fois, dans la régularité de la semaine ' + semaineISO(s.lundi).n + '. Son volume comptera en semaine ' + semaineISO(d).n + '.');
        $('#impact').innerHTML = esc(t.map(y => html`<p class="info">${y}</p>`)); };
      i.oninput = i.onchange = voir; voir();
    },
    async envoi(f) {
      if (!CARNET.estDate(f.date)) return ['Choisis une date.'];
      fermer();
      await avecAnnulation('Séance déplacée au ' + CARNET.dateLongue(f.date) + '.', n => { if (s.locale) n.locales.find(l => l.id === id).date = f.date; else { const a = n.ajustements[id] ??= {}; if (f.date === s.initial.date) delete a.date; else a.date = f.date; if (!Object.keys(a).length) delete n.ajustements[id]; } });
    }
  });
}
function feuilleCorriger(id) {
  const s = trouver(id);
  ouvrir('Corriger la séance', html`${champ('titre', 'Titre', s.titre, { requis: true })}${champ('duree', 'Durée prévue (min ou mm:ss)', s.dureeSec ? s.dureeSec % 60 ? CARNET.horloge(s.dureeSec) : s.dureeSec / 60 : '')}${s.initial ? html`<p class="aide">Le plan initial reste conservé.</p>` : ''}${ERR}${ok('Enregistrer')}`, {
    async envoi(f) {
      const d = CARNET.lireDuree(f.duree), t = f.titre.trim(); if (!t) return ['Le titre est vide.']; if (Number.isNaN(d)) return ['Durée : écris 30 ou 28:30.'];
      fermer(); await avecAnnulation('Séance corrigée.', n => {
        if (s.locale) { const l = n.locales.find(x => x.id === id); l.titre = t; l.dureeSec = d || null; }
        else { const a = n.ajustements[id] ??= {}; delete a.titre; delete a.dureeSec; if (t !== s.initial.titre) a.titre = t; if (d && d !== s.initial.dureeSec) a.dureeSec = d; if (!Object.keys(a).length) delete n.ajustements[id]; }
      });
    }
  });
}
function feuilleAjouter(date) {
  ouvrir('Ajouter', html`${choix('genre', [['libre', 'Séance libre'], ['repos', 'Repos']], 'libre')}
    <div id="hors-repos"><label class="champ"><span>Sport</span><select name="sport" id="c-sport">${Object.entries(SPORTS).map(([k, t]) => html`<option value="${k}">${t}</option>`)}</select></label></div>${champ('date', 'Date', date, { type: 'date', requis: true })}
    <p class="aide">Une séance libre vient en plus du programme : elle compte dans le volume, pas dans le taux de régularité.</p>${ERR}<button class="btn fort" type="submit">Continuer</button>`, {
    pret(z) { const m = () => { $('#hors-repos').hidden = $('[name=genre]:checked', z).value === 'repos'; }; $$('[name=genre]', z).forEach(x => x.onchange = m); },
    async envoi(f) {
      if (!CARNET.estDate(f.date)) return ['Choisis une date.'];
      const rep = f.genre === 'repos', titre = rep ? 'Repos' : nomSport(f.sport), sport = rep ? 'repos' : f.sport;
      if (!rep && f.date <= jour) return void feuilleResultat({ libre: { sport, date: f.date } });
      fermer(); await avecAnnulation(titre + ' ajouté au ' + CARNET.dateLongue(f.date) + '.', n => { n.locales.push({ id: uid('L'), date: f.date, sport, titre, dureeSec: null, etapes: [], court: null }); });
    }
  });
}
function feuilleMesure(m) {
  ouvrir(m ? 'Corriger la mesure' : 'Ajouter une mesure', html`${champ('date', 'Date de la mesure', m?.date || jour, { type: 'date', requis: true })}<div class="deux">${champ('fcRepos', 'FC de repos', m?.fcRepos, { im: 'numeric', ph: 'bpm' })}${champ('vo2', 'VO₂ max', virgule(m?.vo2), { im: 'decimal', ph: 'ml/kg/min' })}</div>${champ('poidsKg', 'Poids en kg', virgule(m?.poidsKg), { im: 'decimal', ph: 'Facultatif' })}
    <p class="aide">Pour une course, des pompes, des tractions ou du gainage, ajoute une séance libre.</p>${ERR}${ok('Enregistrer')}${m ? btn('supprimerMesure', 'Supprimer cette mesure', 'large', { id: m.id }) : btn('ajouter', 'Ajouter une séance', 'large', { date: jour })}`, {
    async envoi(f) {
      const x = { id: m?.id || uid('M'), date: f.date }; for (const k of ['fcRepos', 'vo2', 'poidsKg']) { const v = CARNET.lireNombre(f[k]); if (v !== null) x[k] = v; }
      const e = CARNET.validerMesure(x); if (f.date > jour) e.push('La date est dans le futur.'); if (e.length) return e;
      fermer(); await avecAnnulation('Mesure enregistrée.', n => { n.mesures = n.mesures.filter(y => y.id !== x.id).concat(x); });
    }
  });
}
function feuilleCible(k) {
  const c = etat.cibles.find(x => x.metrique === k), libres = CARNET.OBJ_FINAL.filter(x => !etat.cibles.some(y => y.metrique === x));
  if (!c && !libres.length) return toast('Tous les objectifs disponibles sont déjà définis.');
  const estTemps = m => ['temps5kmSec', 'dureeSec', 'gainageMaxSec', 'gainageSec'].includes(m), aff = (m, v) => v === null || v === undefined ? '' : m === 'distanceM' ? virgule(v / 1000) : estTemps(m) ? CARNET.horloge(v) : v;
  const unite = m => m === 'distanceM' ? 'km par semaine' : estTemps(m) ? 'mm:ss' : 'répétitions';
  ouvrir(c ? 'Modifier l’objectif' : 'Nouvel objectif', html`${c ? html`<h3 class="gros">${M[k].nom}</h3><input type="hidden" name="metrique" value="${k}">` : html`<label class="champ"><span>Mesure</span><select name="metrique" id="c-metrique">${libres.map(x => html`<option value="${x}">${M[x].nom}${M[x].hebdo ? ' par semaine' : ''}</option>`)}</select></label>`}
    ${choix('sens', [['hausse', 'À la hausse'], ['baisse', 'À la baisse']], c?.sens || 'hausse')}<p class="aide" id="unite"></p><div class="deux">${champ('depart', 'Départ', c ? aff(k, c.depart) : '', { ph: 'Si connu' })}${champ('cible', 'Cible', c ? aff(k, c.cible) : '', { requis: true })}</div>${champ('dateDepart', 'Date du départ', c?.dateDepart || jour, { type: 'date', requis: true })}
    ${c ? html`<label class="bascule"><span>Je confirme la modification de cet objectif</span><input type="checkbox" name="accord"></label>` : ''}${ERR}${ok(c ? 'Modifier l’objectif' : 'Créer l’objectif')}${c ? btn('supprimerCible', 'Supprimer l’objectif', 'large', { m: k }) : ''}`, {
    pret(z) { const s = $('[name=metrique]', z), m = e => { $('#unite').textContent = 'Valeurs en ' + unite(s.value) + '.' + (s.value === 'temps5kmSec' ? ' ' + REGLE_5KM : ''); if (e) $(`[name=sens][value=${s.value === 'temps5kmSec' ? 'baisse' : 'hausse'}]`, z).checked = true; }; s.onchange = m; m(); },
    async envoi(f) {
      const m = f.metrique, lire = v => { if (!String(v).trim()) return null; if (estTemps(m)) return String(v).includes(':') ? CARNET.lireDuree(v) : NaN; const n = CARNET.lireNombre(v); return m === 'distanceM' ? Math.round(n * 1000) : n; };
      const x = { metrique: m, sens: f.sens, depart: lire(f.depart), dateDepart: f.dateDepart, cible: lire(f.cible) };
      if (Number.isNaN(x.depart) || Number.isNaN(x.cible)) return [estTemps(m) ? 'Écris les temps sous la forme mm:ss, par exemple 28:30.' : 'Un nombre est attendu.'];
      const e = CARNET.validerCible(x); if (c && !f.accord) e.push('Coche la confirmation pour modifier cet objectif.'); if (e.length) return e;
      fermer(); await avecAnnulation(c ? 'Objectif modifié.' : 'Objectif créé.', n => { const i = n.cibles.findIndex(y => y.metrique === m); if (i < 0) n.cibles.push(x); else n.cibles[i] = x; });
    }
  });
}
function feuilleEcheance() {
  const g = etat.reglages;
  ouvrir('Échéance', html`${champ('echeance', 'Date de l’échéance', g.echeance, { type: 'date', requis: true })}<label class="bascule"><span>Date provisoire</span><input type="checkbox" name="provisoire" ${brut(g.provisoire ? 'checked' : '')}></label><p class="aide">Changer la date ne touche à aucun résultat.</p>${ERR}${ok('Enregistrer')}`, {
    async envoi(f) { if (!CARNET.estDate(f.echeance)) return ['Choisis une date.']; fermer(); await avecAnnulation('Échéance mise à jour.', n => { n.reglages.echeance = f.echeance; n.reglages.provisoire = !!f.provisoire; }); }
  });
}
function feuilleDepart() {
  const g = etat.reglages;
  ouvrir('Ta préparation', html`<p>Ces informations restent sur cet appareil. Tu peux les modifier plus tard.</p>${champ('prenom', 'Prénom, facultatif', g.prenom)}${champ('echeance', 'Date de ton échéance', '', { type: 'date' })}<label class="bascule"><span>Date provisoire</span><input type="checkbox" name="provisoire" checked></label>${ERR}${ok('C’est parti')}${btn('fermer', 'Plus tard', 'large')}`, {
    async envoi(f) { if (f.echeance && !CARNET.estDate(f.echeance)) return ['Choisis une date réelle.']; await modifier(n => { Object.assign(n.reglages, { prenom: f.prenom.trim(), echeance: f.echeance || null, provisoire: !!f.provisoire }); }); fermer(); }
  });
}
function feuilleReglages() {
  const g = etat.reglages;
  ouvrir('Réglages', html`${champ('prenom', 'Prénom', g.prenom)}${champ('devise', 'Devise, facultative', devise(g.devise))}${champ('debut', 'Début de ma préparation', g.debut, { type: 'date', requis: true })}<label class="bascule"><span>Animations</span><input type="checkbox" name="animations" ${brut(g.animations ? 'checked' : '')}></label>${ERR}${ok('Enregistrer')}
    <h3>Mes données ${etat.demo ? '(démo)' : ''}</h3><p class="aide">Elles sont uniquement sur cet appareil, et iOS peut les effacer. ${etat.sauvegardeLe ? 'Dernière sauvegarde : ' + CARNET.dateAn(CARNET.aujourdhui(Date.parse(etat.sauvegardeLe))) + '.' : 'Aucune sauvegarde pour l’instant.'}</p>
    <div class="duo">${btn('sauver', html`${ico('exporter')}Sauvegarder tout`)}${btn('restaurer', html`${ico('importer')}Restaurer`)}</div>
    <h3>Démo</h3>${etat.demo ? html`${APERCU ? '' : btn('quitterDemo', 'Passer à ma base personnelle', 'large')}${btn('resetDemo', 'Réinitialiser la démo à la date du jour', 'large')}${btn('refDemo', 'Rejouer l’exemple de la semaine 1 de 2027', 'large')}` : html`${btn('demarrer', 'Ouvrir la démo', 'large', { m: 'demo' })}<p class="aide">Ta base personnelle reste intacte.</p>`}
    <p class="aide centre">Panache ${VERSION}. Aucune mesure n’est envoyée sur Internet. Projet personnel, sans lien officiel avec une institution.</p>`, {
    async envoi(f) { if (!CARNET.estDate(f.debut)) return ['Choisis une date de début.']; fermer(); await avecAnnulation('Réglages enregistrés.', n => { Object.assign(n.reglages, { prenom: f.prenom.trim(), devise: f.devise.trim(), debut: f.debut, animations: !!f.animations }); }); }
  });
}

/* ---------- Actions ---------- */
const progres = (id, fn) => modifier(n => { fn(n.progressions[id] ??= { coches: [], acc: 0, depuis: null }); });
const aller = async (m, e) => { try { await charger(m, e); } catch (x) { console.error(x); return toast('Base illisible sur cet appareil.'); } fermer(); onglet = 'accueil'; rendre.meme = null; rendre(); };
const A = {
  onglet: d => { onglet = d.o; if (d.o === 'performances' && semaine > lundiDe(jour)) semaine = lundiDe(jour); rendre(); if (rendre.meme === d.o) scrollTo(0, 0); },
  demarrer: async d => { await aller(d.m); if (mode === 'perso' && !etat.reglages.echeance) feuilleDepart(); }, quitterDemo: () => A.demarrer({ m: 'perso' }), resetDemo: () => aller('demo', DEMO.etatDemo(jour)),
  refDemo: async () => { await aller('demo', DEMO.etatReference(jour)); semaine = '2027-01-04'; onglet = 'programme'; rendre(); },
  reglages: feuilleReglages, echeance: feuilleEcheance, fermer, sauver,
  sem: d => { semaine = d.n === '0' ? lundiDe(jour) : plus(semaine, Number(d.n)); rendre(); }, semaine: d => { semaine = d.l; onglet = 'programme'; rendre(); },
  jour: d => { semaine = lundiDe(d.date); onglet = 'programme'; rendre(); $('#j-' + d.date)?.scrollIntoView({ block: 'center' }); },
  periode: d => { periode = Number(d.n); rendre(); },
  seance: d => feuilleSeance(d.id), courte: d => feuilleSeance(d.id, true), version: d => feuilleSeance(d.id, d.c === '1'),
  chrono: async d => { const courte = d.c === '1'; await progres(d.id, p => { if (!!p.courte !== courte) { p.courte = courte; p.coches = []; } if (p.depuis) { p.acc = temps(p); p.depuis = null; } else p.depuis = Date.now(); }); feuilleSeance(d.id, courte); },
  recup: d => feuilleSeance.recup(Number(d.n)),
  finir: d => { const s = trouver(d.id); feuilleResultat({ s, courte: d.c === undefined ? !!etat.progressions[d.id]?.courte : d.c === '1' }); },
  passer: d => { const s = trouver(d.id); return avecAnnulation('C’est noté. On regarde devant.', n => { n.resultats.push({ id: uid('R'), seanceId: s.id, date: s.date, sport: s.sport, statut: 'manquee', exercices: [] }); delete n.progressions[s.id]; }); },
  resultat: d => { const r = etat.resultats.find(x => x.id === d.id); ouvrir(r.titre || nomSport(r.sport), html`<p class="meta">${ico(r.sport)}${CARNET.dateLongue(r.date)}</p><div class="resume-res">${pastille(r.statut)}${detailRes(r)}</div><div class="duo">${btn('corrigerRes', 'Corriger la saisie', '', { id: r.id })}${btn('annulerRes', 'Supprimer', '', { id: r.id })}</div>`); },
  corrigerRes: d => feuilleResultat({ r: etat.resultats.find(x => x.id === d.id) }),
  annulerRes: d => { fermer(); return avecAnnulation('Saisie annulée.', n => { n.resultats = n.resultats.filter(r => r.id !== d.id); n.locales.forEach(l => { if (l.resId === d.id) delete l.resId; }); }); },
  deplacer: d => feuilleDeplacer(d.id), corriger: d => feuilleCorriger(d.id), mettreDate: d => { const i = $('#c-date'); i.value = d.d; i.dispatchEvent(new Event('change')); },
  repos: d => { fermer(); return avecAnnulation('Séance passée en repos. Elle ne compte plus dans le taux.', n => { (n.ajustements[d.id] ??= {}).repos = true; delete n.progressions[d.id]; }); },
  finRepos: d => { fermer(); return avecAnnulation('Séance rétablie.', n => { delete n.ajustements[d.id].repos; if (!Object.keys(n.ajustements[d.id]).length) delete n.ajustements[d.id]; }); },
  retirer: d => { fermer(); return avecAnnulation('Activité retirée.', n => { n.locales = n.locales.filter(l => l.id !== d.id); delete n.progressions[d.id]; }); },
  ajouter: d => feuilleAjouter(d.date), mesure: () => feuilleMesure(),
  mesures: () => ouvrir('Mesures', html`${etat.mesures.slice().sort((a, b) => a.date < b.date ? 1 : -1).map(m => html`<button type="button" class="valeur" data-a="editerMesure" data-id="${m.id}"><span>${CARNET.dateAn(m.date)}</span><b>${['fcRepos', 'vo2', 'poidsKg'].filter(k => m[k]).map(k => M[k].f(m[k])).join(' · ')}</b></button>`)}`),
  editerMesure: d => feuilleMesure(etat.mesures.find(m => m.id === d.id)), supprimerMesure: d => { fermer(); return avecAnnulation('Mesure supprimée.', n => { n.mesures = n.mesures.filter(m => m.id !== d.id); }); },
  cible: d => feuilleCible(d.m), supprimerCible: d => { fermer(); return avecAnnulation('Objectif supprimé.', n => { n.cibles = n.cibles.filter(c => c.metrique !== d.m); }); },
  bilan: feuilleBilan,
  anecdote: () => { const b = $('.anecdote button'), o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(o)); $('#source').hidden = !o; },
  importer: () => feuilleLire('Importer ma semaine', 'Le programme préparé avec Claude, au format PROGRAMME. Rien n’est enregistré avant ta confirmation.', verifierProgramme, etat.demo ? html`<h3>Exemples de démo</h3>${btn('exempleSuivant', 'Essayer avec la semaine prochaine', 'large')}${etat.programmes.some(p => p.id === '2027-S01') ? btn('exempleS02', 'Essayer avec la semaine 2 de 2027', 'large') : ''}` : ''),
  exempleSuivant: () => montrerErr(verifierProgramme(JSON.stringify(DEMO.semaineSuivante(jour)))), exempleS02: () => montrerErr(verifierProgramme(JSON.stringify(EXEMPLES.programme))),
  restaurer: () => feuilleLire('Restaurer', 'Choisis une sauvegarde complète. Tu verras son contenu avant de remplacer quoi que ce soit.', verifierSauvegarde)
};
const montrerErr = m => { if (m?.length && $('#erreurs')) $('#erreurs').innerHTML = esc(m.map(x => html`<p>${x}</p>`)); };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) Promise.resolve(A[b.dataset.a]?.({ ...b.dataset })).catch(() => {}); });
document.addEventListener('change', e => {
  const c = e.target.dataset.c, d = e.target.dataset; if (e.target.type === 'button') return;
  if (c === 'memesJours') { memesJours = e.target.checked; rendre(); }
  if (c === 'metrique') { metrique = e.target.value; rendre(); $('#metrique').focus({ preventScroll: true }); }
  if (c === 'etape') progres(d.id, p => { const courte = !!d.courte, i = Number(d.i); if (!!p.courte !== courte) { p.courte = courte; p.coches = []; } p.coches = e.target.checked ? [...new Set([...p.coches, i])] : p.coches.filter(x => x !== i); }).catch(() => {});
});
/* Lecture du graphique au doigt ou à la souris */
function lirePoint(e) {
  const g = e.target.closest?.('.graphe'); if (!g) return;
  const r = g.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 340; let m = null;
  $$('.pt', g).forEach(p => { const d = Math.abs(p.getAttribute('cx') - x); p.classList.remove('sel'); if (!m || d <= m.d) m = { p, d }; });
  m.p.classList.add('sel'); const [v, t] = m.p.dataset.l.split('|'); $('.lecture b').textContent = v; $('.lecture span').textContent = t;
}
/* Page Programme : glisser vers la gauche ouvre la semaine suivante, vers la droite la précédente. Le défilement vertical reste au navigateur. */
let glisse = null, finGlisse = 0;
const vue = $('#vue');
vue.addEventListener('touchstart', e => { const t = e.touches[0]; glisse = onglet === 'programme' && e.touches.length === 1 && t.clientX > 24 && t.clientX < innerWidth - 24 ? { x: t.clientX, y: t.clientY, t: e.timeStamp } : null; }, { passive: true });
vue.addEventListener('touchcancel', () => { glisse = null; }, { passive: true });
vue.addEventListener('touchend', e => {
  if (!glisse) return;
  const t = e.changedTouches[0], dx = t.clientX - glisse.x, dy = t.clientY - glisse.y, bref = e.timeStamp - glisse.t < 900; glisse = null;
  if (!bref || Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
  finGlisse = Date.now(); A.sem({ n: dx < 0 ? 7 : -7 });
  const c = $('.page', vue); c.classList.add(dx < 0 ? 'vient-droite' : 'vient-gauche');
}, { passive: true });
vue.addEventListener('click', e => { if (Date.now() - finGlisse < 350) { e.stopPropagation(); e.preventDefault(); } }, true); // un glissement n'ouvre pas la séance sous le doigt
document.addEventListener('pointerdown', lirePoint); document.addEventListener('pointermove', lirePoint);
/* Le jour change : on rafraîchit au retour dans l'application */
const verifierJour = () => { const j = CARNET.aujourdhui(); if (j !== jour) { if (semaine === lundiDe(jour)) semaine = lundiDe(j); jour = j; } if (etat && !feuille.open) rendre(); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) { verifierJour(); if ($('#chrono') && Object.values(etat?.progressions || {}).some(p => p.depuis)) { veille = null; garderAllume(true); } } });
setInterval(() => { if (CARNET.aujourdhui() !== jour) verifierJour(); }, 60000);

if (mode === 'demo' || mode === 'perso') { try { await charger(mode); } catch (e) { console.error(e); etat = null; toast('La base locale n’a pas pu être ouverte.'); } }
rendre();
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !APERCU) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
