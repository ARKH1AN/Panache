# Panache

Application personnelle de préparation sportive, pensée pour l'iPhone. Une séance prévue, une plume à gagner.

- HTML, CSS et JavaScript, sans dépendance ni étape de construction.
- Les données restent dans le navigateur de l'appareil. Aucune mesure n'est envoyée sur Internet.
- La démo ne contient que des données fictives.
- Projet personnel, sans lien officiel avec une institution.

## Installer sur l'iPhone

Ouvrir l'adresse dans Safari, toucher Partager, puis « Sur l'écran d'accueil ». Lancer ensuite l'application depuis son icône.

## Publier une nouvelle version

Changer `CACHE` dans `sw.js` et `VERSION` dans `js/app.js`.

Polices : Big Shoulders Stencil et Barlow Condensed, licence OFL, voir `fonts/`.

## Nouveautés de la 1.3

- Résultats : champs facultatifs `type` (course `libre` ou `fractionne`, football `match` ou `entrainement`, ski `alpin` ou `randonnee`), `deniveleM`, `crawlM`, `brasseM`. Les anciennes saisies et sauvegardes restent lisibles.
- `temps5kmSec` : temps moyen au 5 km, soit temps total / distance totale × 5 km sur les courses libres de 5 km inclus à 10 km exclus des 28 derniers jours.
- PROGRAMME : chaque jour accepte un champ facultatif `"anecdote": { "texte": "…", "source": "https://…" }`, affiché ce jour-là sur l'accueil, sur deux lignes au plus. Viser 90 caractères ; la limite acceptée est de 400. La source, obligatoire, s'affiche en touchant l'anecdote.
