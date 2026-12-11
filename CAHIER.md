# La Vigie des Risques — fiche projet

Suite **Chantier** (accent orange de la version 2.0). Dépôt : `didail84/vigie-des-risques`.

## État au 4 décembre 2026

- Version en cours : **2.1.0** (socle commun 2.0.1 + banc d'essai des calculs). 2.0.0 = version livrée par Didier.
- Ce que fait le logiciel : surveillance des risques naturels pour la maison et les chantiers (pluies et crues, érosion, feux de forêt, séismes, volcans, argiles…), poste de veille, go / pas go de chantier sur 72 h, bulletin du matin, assistant IA Gemini. Détail dans `README.md`.
- Technique : Electron 37.10.3 ; données publiques Géorisques, Open-Meteo, Hub'Eau / Vigicrues, EMSC / USGS, RainViewer ; `relais.json` pour Relais et Grand Ménage.
- Fabrication : `.github/workflows/build.yml` construit les applications Mac et Windows quand une version est publiée (étiquette `v2.0.0`…) et les joint à la release.

## Socle commun (mode intégré)

- `app/socle/socle.js` + `hote-vigie-des-risques.js`, `socle-main.js`, pont dans `preload.js`.
- La Vigie garde sa barre d'état (bouton « ⚙ Sauvegardes et réglages » et 🔔 ajoutés), sa recherche de lieu, ses profils famille, son thème et sa copie de secours quotidienne.
- Les données (fichier `vigie-donnees.json`) ont un miroir dans le stockage de la page pour que les sauvegardes du socle les contiennent ; une restauration réécrit le fichier puis recharge.
- Base commune : chantiers de la Vigie partagés (avec GPS) ; commande Ctrl+K « Surveiller les chantiers de la base commune ».

## Banc d'essai

- `tests/banc-calculs.js` (37 cas, fonctions prises telles quelles dans `app/core.js`) : USLE (parcelle de référence LS = 1, exposants m, classes), LS refait avec la formule en pieds, indice feux, go / pas go (seuils, gel, rafales, seuils du chantier, frise 3 h), crues, séismes, cohérence.
- `tests/demarrage.js` : `electron . --banc-essai` ouvre l'appli avec un dossier vide et vérifie socle, bouton, recherche, miroir des données, aucun plantage.
- `npm test` lance les trois ; `build.yml` ne fabrique les applications que si le banc est vert.

## Historique

- 2026-12-09 — **2.2.1** : série de tests commune (socle 3.1) ; Sécurité : module d’envoi des mails (nodemailer) mis à jour en version 10.6.5 — 22 failles connues de la version 6.9.16 corrigées
- 2026-12-05 — **2.2.0** : socle 3.0.0 « Le Carrefour » (réglages communs, registre et lancement des logiciels, Ctrl+Maj+K, rangement de la fenêtre, panneaux redimensionnables, dispositions, mode chantier, presse-papiers chantier, envois entre logiciels, Quoi de neuf, Prochainement, Mon idée, astuces, santé).

- 2026-12-04 : 2.1.0 — socle commun 2.0.1 et banc d'essai des calculs.

- 2026-12-04 : première mise en ligne du code sur GitHub.

## Propriété (2026-12-11)
- Mention « © DIDIER BELTRAN — Toute reproduction et modification du logiciel est interdite. » en bas de la fenêtre (barre d'état) et dans « À propos » — socle 3.2.0 pour les logiciels JavaScript, étiquette permanente de la barre d'état pour les logiciels Python. Licence : tous droits réservés (fichier `LICENSE`, `"license": "UNLICENSED"`), validé par Didier le 11/12/2026.
