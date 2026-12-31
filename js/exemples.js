/* Exemples du contrat JSON v1, réservés à la démo. Identiques aux fichiers de exemples/. */
globalThis.EXEMPLES = { bilan: {
  "version": 1,
  "type": "BILAN",
  "demo": true,
  "id": "B-2027-S01",
  "lundi": "2027-01-04",
  "echeance": "2027-06-30",
  "provisoire": true,
  "cibles": [
    {
      "metrique": "pompesSerie",
      "sens": "hausse",
      "depart": 2,
      "dateDepart": "2027-01-04",
      "cible": 10
    }
  ],
  "contexte": {
    "fatigue": 3,
    "contraintes": "Mercredi matin, 10 min disponibles",
    "note": "Semaine chargée"
  },
  "semaines": [
    {
      "plan": {
        "version": 1,
        "type": "PROGRAMME",
        "demo": true,
        "id": "2027-S01",
        "revision": 1,
        "lundi": "2027-01-04",
        "bilanSource": null,
        "coach": {
          "commentaire": "Démonstration",
          "priorite": "Régularité",
          "ajustement": "Créneau court le mercredi matin."
        },
        "objectifs": [
          {
            "metrique": "seances",
            "cible": 2
          }
        ],
        "jours": [
          {
            "date": "2027-01-04",
            "seances": [
              {
                "id": "2027-S01-0",
                "sport": "course",
                "titre": "Sortie facile",
                "dureeSec": 1200,
                "etapes": [
                  "Marche 5 min",
                  "Course facile 10 min",
                  "Marche 5 min"
                ],
                "court": "Marche facile 10 min"
              }
            ]
          },
          {
            "date": "2027-01-05",
            "seances": []
          },
          {
            "date": "2027-01-06",
            "seances": [
              {
                "id": "2027-S01-2",
                "sport": "mobilite",
                "titre": "Mobilité",
                "dureeSec": 900,
                "etapes": [
                  "Mobilité douce sans charge pendant 15 min"
                ],
                "court": "Mobilité douce 10 min"
              }
            ]
          },
          {
            "date": "2027-01-07",
            "seances": []
          },
          {
            "date": "2027-01-08",
            "seances": []
          },
          {
            "date": "2027-01-09",
            "seances": []
          },
          {
            "date": "2027-01-10",
            "seances": []
          }
        ]
      },
      "resultats": [
        {
          "id": "R1",
          "seanceId": "2027-S01-0",
          "date": "2027-01-04",
          "sport": "course",
          "statut": "faite",
          "dureeSec": 1200,
          "distanceM": 2600,
          "fcMoy": 145,
          "fcMax": 161,
          "difficulte": 3,
          "note": "Terrain plat",
          "exercices": []
        },
        {
          "id": "R2",
          "seanceId": "2027-S01-2",
          "date": "2027-01-06",
          "sport": "mobilite",
          "statut": "partielle",
          "dureeSec": 480,
          "note": "Manque de temps",
          "exercices": []
        }
      ],
      "mesures": [
        {
          "date": "2027-01-10",
          "vo2": 42.1,
          "fcRepos": 58
        }
      ]
    }
  ]
},
programme: {
  "version": 1,
  "type": "PROGRAMME",
  "demo": true,
  "id": "2027-S02",
  "revision": 1,
  "lundi": "2027-01-11",
  "bilanSource": "B-2027-S01",
  "coach": {
    "commentaire": "Une sortie complète et une séance courte. Le créneau du mercredi a manqué. Une seule course ne suffit pas pour conclure sur l’endurance.",
    "priorite": "Régularité",
    "ajustement": "Créneau court le mercredi matin."
  },
  "objectifs": [
    {
      "metrique": "seances",
      "cible": 2
    }
  ],
  "jours": [
    {
      "date": "2027-01-11",
      "seances": [
        {
          "id": "2027-S02-0",
          "sport": "course",
          "titre": "Sortie facile",
          "dureeSec": 1200,
          "etapes": [
            "Marche 5 min",
            "Course facile 10 min",
            "Marche 5 min"
          ],
          "court": "Marche facile 10 min"
        }
      ]
    },
    {
      "date": "2027-01-12",
      "seances": []
    },
    {
      "date": "2027-01-13",
      "seances": [
        {
          "id": "2027-S02-2",
          "sport": "mobilite",
          "titre": "Mobilité",
          "dureeSec": 600,
          "etapes": [
            "Mobilité douce sans charge pendant 10 min"
          ],
          "court": "Mobilité douce 10 min"
        }
      ]
    },
    {
      "date": "2027-01-14",
      "seances": []
    },
    {
      "date": "2027-01-15",
      "seances": []
    },
    {
      "date": "2027-01-16",
      "seances": []
    },
    {
      "date": "2027-01-17",
      "seances": []
    }
  ]
} };
