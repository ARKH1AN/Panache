/* Stockage local. Deux bases IndexedDB distinctes : la démo ne touche jamais la base personnelle. */
(function (racine) {
'use strict';
const NOMS = { perso: 'carnet-perso', demo: 'carnet-demo' };
const ouvertes = {}, secours = {};
let durable = true;
function ouvrir(mode) {
  return ouvertes[mode] ??= new Promise((ok, non) => {
    const r = indexedDB.open(NOMS[mode], 1);
    r.onupgradeneeded = () => r.result.createObjectStore('etat');
    r.onsuccess = () => { r.result.onclose = () => delete ouvertes[mode]; ok(r.result); };
    r.onerror = () => { delete ouvertes[mode]; non(r.error); };
  });
}
async function lire(mode) {
  let db;
  try { db = await ouvrir(mode); }
  catch { delete ouvertes[mode]; durable = false; return secours[mode] || null; } // stockage bloqué : mémoire vive, signalée à l'écran
  return new Promise((ok, non) => { const r = db.transaction('etat').objectStore('etat').get('courant'); r.onsuccess = () => ok(r.result || null); r.onerror = () => non(r.error); });
}
/* Tout l'état tient dans un enregistrement : l'écriture réussit entièrement ou pas du tout. */
async function ecrire(mode, etat) {
  if (!durable) { secours[mode] = structuredClone(etat); return; }
  const db = await ouvrir(mode);
  await new Promise((ok, non) => { const t = db.transaction('etat', 'readwrite'); t.objectStore('etat').put(etat, 'courant'); t.oncomplete = () => ok(); t.onerror = t.onabort = () => non(t.error); });
}
const pref = {
  lire() { try { return localStorage.getItem('carnet-mode'); } catch { return null; } },
  ecrire(m) { try { m ? localStorage.setItem('carnet-mode', m) : localStorage.removeItem('carnet-mode'); } catch {} }
};
racine.DB = { lire, ecrire, pref, get durable() { return durable; } };
})(globalThis);
