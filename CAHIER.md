# La Vigie des Risques — fiche projet

Suite **Chantier** (accent orange de la version 2.0). Dépôt : `didail84/vigie-des-risques`.

## État au 4 décembre 2026

- Version mise en ligne : **2.0.0**, telle que livrée par Didier (code du kit d'installation, sans modification).
- Ce que fait le logiciel : surveillance des risques naturels pour la maison et les chantiers (pluies et crues, érosion, feux de forêt, séismes, volcans, argiles…), poste de veille, go / pas go de chantier sur 72 h, bulletin du matin, assistant IA Gemini. Détail dans `README.md`.
- Technique : Electron 37.10.3 ; données publiques Géorisques, Open-Meteo, Hub'Eau / Vigicrues, EMSC / USGS, RainViewer ; `relais.json` pour Relais et Grand Ménage.
- Fabrication : `.github/workflows/build.yml` construit les applications Mac et Windows quand une version est publiée (étiquette `v2.0.0`…) et les joint à la release.

## Reste à faire

- Brancher le socle commun 2.0 (sauvegardes, corbeille, base commune des chantiers, plantages, Réglages communs).
- Banc d'essai des calculs (USLE/RUSLE, indice feux, seuils go / pas go) et workflow `qualite.yml`.

## Historique

- 2026-12-04 : première mise en ligne du code sur GitHub.
