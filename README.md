# La Vigie des Risques

Logiciel Mac / Windows (Electron) de surveillance des risques naturels pour la maison et les chantiers :
fortes pluies et crues, érosion des terrains et des berges, feux de forêt, séismes, volcans,
retrait-gonflement des argiles, submersion, avalanches. Interface en français, thème sombre, mode enfants.

## Nouveautés 2.1

- **Socle commun** des logiciels de Didier : bouton « ⚙ Sauvegardes et réglages » en bas (ou Ctrl+,) — sauvegardes automatiques dans `Documents/Didail/Sauvegardes` (une par jour, toutes les 30 min si modifié, avant chaque mise à jour) et restauration en un clic, 2ᵉ copie vers un NAS ou Drive, code de verrouillage, mode démo, journal des plantages.
- **Base commune** : les chantiers de la Vigie apparaissent dans Roseau Gestion, PhotoMaster, Atelier Bois… ; Ctrl+K › « Surveiller les chantiers de la base commune » ajoute à la veille les chantiers localisés des autres logiciels.
- **Ctrl+K** : recherche dans les lieux, les écrans et les commandes.
- **Banc d'essai des calculs** (37 cas) : érosion USLE, indice feux, go / pas go, crues, séismes — lancé avant chaque fabrication.

## Nouveautés 2.0
- Nouvelle interface : barre latérale par groupes, **Poste de veille** (indicateurs, tableau des lieux, panneau de détail, fil des alertes), barre d'état des sources, accent orange de la suite Chantier, nouvelle icône (la tour de veille).
- **Veille de fond** : icône près de l'horloge, notifications système, heures silencieuses, lancement au démarrage.
- **Journal des alertes** : historique filtrable, notes, export CSV.
- **Frise 72 h go / pas go** par tranches de 3 h pour chaque chantier.
- **Mode crise** plein écran.
- **Bulletin du matin** automatique en PDF, envoi par mail (Gmail).
- **Partage** d'une décision de chantier (message prêt pour l'équipe, mail, PDF).
- **Comparateur avant / après** photo avec curseur.
- **Radar de pluie** animé (RainViewer) sur la carte.
- **Réglages en 9 rubriques**, test des sources, taille du texte, couleur d'accent, page d'accueil au choix, équipe.

## Fonctions
1. **Carte** : fond IGN, couches Géorisques (PPR inondation, argiles, mouvements de terrain, cavités, zonage sismique…), séismes récents.
2. **Fiche d'un lieu** : risques de la commune, zone sismique, argiles, PPR, arrêtés CatNat (Géorisques) — export PDF / CSV.
3. **Pluies et crues** : cumuls 24 h à 30 j, prévision 7 jours (Open-Meteo), hauteurs des rivières proches (Hub'Eau / Vigicrues), vigilance Météo-France (clé facultative).
4. **Érosion** : calcul USLE/RUSLE simplifié, comparaison des couvertures, choix des techniques de génie végétal pour les berges.
5. **Feux de forêt** : indice maison (estimation) sur 3 jours, obligations de débroussaillement, bons réflexes.
6. **Séismes et volcans** : CSEM/EMSC (USGS en secours), bulletin hebdomadaire Smithsonian.
7. **Mes chantiers** : météo de terrassement go / pas go avec seuils, journal de pluie, photos avant/après, analyse IA, rapport PDF.
8. **Tableau de bord** : pastilles vert / jaune / orange / rouge pour la maison et chaque chantier.
9. **Famille** : profils, plan familial de mise en sûreté, kit d'urgence, numéros, mode enfants.
10. **Apprendre** : fiches « comment ça marche », frise des grandes catastrophes, quiz.
11. **Bibliothèque** : 55 ouvrages et guides de référence vérifiés (17 gratuits en ligne), par thème et par public, avec suivi « je l'ai / à lire / lu ».
12. **Assistant IA** (Gemini) avec le contexte du lieu choisi.
13. Sauvegarde automatique locale, export/import JSON, mises à jour GitHub, compatible Relais.

## Installer
Télécharger `VigieDesRisques-installation.zip` dans les releases, puis lancer `Installer_Mac.command` ou `Installer_Windows.bat` (voir `LISEZMOI.txt`).

## Développement
```
npm install
npm start
```

## Sources des données
Géorisques (MTE / BRGM), Open-Meteo, Hub'Eau hydrométrie, Météo-France, CSEM-EMSC, USGS, Smithsonian GVP, IGN Géoplateforme.
Ce logiciel ne remplace pas les alertes officielles.

© DIDIER BELTRAN — Toute reproduction et modification du logiciel est interdite. Tous droits réservés (voir LICENSE).
