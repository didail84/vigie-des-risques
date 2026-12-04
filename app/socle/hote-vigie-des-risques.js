/*
 * La Vigie des Risques — branchement du socle 2.0 (mode intégré)
 * ------------------------------------------------------------------
 * La Vigie garde sa barre d'état, sa recherche de lieu, ses profils famille, son thème et sa
 * copie de secours quotidienne. Le socle ajoute :
 *  - sauvegardes automatiques dans Documents/Didail/Sauvegardes (une par jour, toutes les 30 min
 *    si modifié, avant chaque mise à jour), 2ᵉ copie vers un NAS ou Drive, restauration en un clic ;
 *  - base commune : les chantiers de la Vigie sont partagés avec Roseau Gestion, PhotoMaster,
 *    Atelier Bois…, et les chantiers localisés des autres logiciels peuvent être surveillés ici ;
 *  - recherche Ctrl+K (lieux, écrans, commandes), journal des plantages, code de verrouillage,
 *    mode démo, Réglages communs (Ctrl+, ou bouton ⚙ de la barre du bas).
 * Ce fichier n'utilise jamais le nom « S » pour le socle : S est l'état de la Vigie.
 */
(function () {
  'use strict';
  var SC = window.Socle;
  if (!SC) return;
  var CLE = 'vigie-donnees';
  var appli = typeof MODE !== 'undefined' && MODE === 'app';
  var ecrireFichier = (typeof P !== 'undefined') ? P.enregistrer.bind(P) : null;

  /* Dans l'appli installée, les données sont dans un fichier : on en garde un miroir dans le
     stockage de la page pour que les sauvegardes du socle les contiennent. */
  function miroir(json) { try { localStorage.setItem(CLE, json); } catch (e) { /* trop gros : la copie quotidienne de la Vigie reste */ } }
  if (appli && ecrireFichier) {
    P.enregistrer = function (json) { miroir(json); return ecrireFichier(json); };
    P.charger().then(function (d) { if (d) miroir(JSON.stringify(d)); }).catch(function () {});
  }

  SC.init({
    logiciel: 'La Vigie des Risques', version: (typeof VERSION !== 'undefined' ? VERSION : '2.1.0'), suite: 'chantier',
    cles: [CLE], depot: 'didail84/vigie-des-risques',
    recharger: function () {
      /* après une restauration : le miroir restauré redevient le fichier de données, puis on recharge */
      var t = null; try { t = localStorage.getItem(CLE); } catch (e) { /* rien */ }
      if (appli && ecrireFichier && t) { Promise.resolve(ecrireFichier(t)).then(function () { location.reload(); }); }
      else location.reload();
    },
    demo: {noms: ['nom', 'adresse', 'bulletinMail', 'smtpUser'], villes: ['commune', 'adresse', 'label'], prix: []}
  });

  /* La Vigie garde son Annuler (menu Édition) et son thème ; l'aide F1 du socle reste */
  SC.raccourcis = SC.raccourcis.filter(function (r) { return ['Ctrl+Z', 'Ctrl+Maj+Z', 'Ctrl+Maj+D'].indexOf(r.combo) < 0; });
  SC.ui.installer({barre: false});
  var st = document.createElement('style');
  st.textContent = '.sc-panneau{bottom:34px}#etat .vg-sc{background:none;border:0;color:inherit;font:inherit;cursor:pointer;padding:0 6px;opacity:.85}#etat .vg-sc:hover{opacity:1;text-decoration:underline}';
  document.head.appendChild(st);

  /* Boutons « ⚙ Sauvegardes et réglages » et 🔔 dans la barre d'état de la Vigie (redessinée souvent) */
  function poser() {
    var b = document.getElementById('etat');
    if (!b || b.querySelector('.vg-sc')) return;
    var n = document.createElement('button'); n.type = 'button'; n.className = 'vg-sc'; n.textContent = '🔔'; n.title = 'Notifications';
    n.onclick = function () { SC.notifications.ouvrirCentre(); };
    var x = document.createElement('button'); x.type = 'button'; x.className = 'vg-sc'; x.textContent = '⚙ Sauvegardes et réglages';
    x.title = 'Réglages communs : sauvegardes, base commune, verrouillage, mode démo (Ctrl+,)';
    x.onclick = function () { SC.ui.reglages(); };
    b.insertBefore(n, b.lastElementChild); b.insertBefore(x, b.lastElementChild);
  }
  var obs = new MutationObserver(poser);
  function observer() { var b = document.getElementById('etat'); if (b) { obs.observe(b, {childList: true}); poser(); } else setTimeout(observer, 300); }
  observer();

  function etat() { try { return S; } catch (e) { return null; } }
  function lieux() { var s = etat(); return (s && s.lieux) || []; }

  /* ---------- Recherche Ctrl+K ---------- */
  SC.recherche.source('Lieux surveillés', function () {
    return lieux().map(function (l) {
      return {titre: l.nom, sous: (l.type === 'chantier' ? 'Chantier' : l.type === 'maison' ? 'Maison' : 'Lieu') + (l.adresse ? ' · ' + l.adresse : ''), ouvrir: function () {
        if (l.type === 'chantier' && typeof CHANTIER !== 'undefined') { CHANTIER = l.id; aller('chantiers'); } else if (typeof A !== 'undefined' && A.voirFiche) A.voirFiche({dataset: {id: l.id}});
      }};
    });
  });
  SC.recherche.source('Écrans', function () {
    return (typeof VUES !== 'undefined' ? VUES : []).map(function (v) { return {titre: v[2], sous: 'Aller à l’écran', ouvrir: function () { aller(v[0]); }}; });
  });

  /* ---------- Base commune ---------- */
  function partager() {
    lieux().filter(function (l) { return l.type === 'chantier'; }).forEach(function (l) {
      SC.base.liste('chantier').then(function (liste) {
        if (liste.some(function (c) { return SC.u.norm(c.nom) === SC.u.norm(l.nom); })) return;
        SC.base.enregistrer('chantier', {nom: l.nom, adresse: l.adresse || '', ville: (l.fiche && l.fiche.commune) || '', lat: l.lat, lon: l.lon, source: 'La Vigie des Risques'}, true);
      });
    });
  }
  async function importer() {
    if (typeof creerLieu !== 'function') return;
    var liste = await SC.base.liste('chantier'), connus = lieux().map(function (l) { return SC.u.norm(l.nom); }), n = 0;
    liste.filter(function (c) { return typeof c.lat === 'number' && typeof c.lon === 'number' && connus.indexOf(SC.u.norm(c.nom)) < 0; }).forEach(function (c) {
      var l = creerLieu({label: c.adresse || c.nom, lat: c.lat, lon: c.lon, commune: c.ville || ''}, 'chantier');
      l.nom = c.nom; n++;
      if (typeof chargerLieu === 'function') chargerLieu(l);
    });
    if (typeof sauver === 'function') sauver();
    if (typeof rendre === 'function') rendre();
    SC.notifications.toast(n ? n + ' chantier(s) de la base commune ajouté(s) à la veille' : 'Aucun nouveau chantier localisé dans la base commune', n ? 'ok' : 'info');
  }
  SC.recherche.commande('Surveiller les chantiers de la base commune (Roseau Gestion, Atelier Bois…)', importer);
  SC.recherche.commande('Partager mes chantiers dans la base commune', function () { partager(); SC.notifications.toast('Chantiers partagés', 'ok'); });
  setTimeout(partager, 6000);

  /* ---------- Aide ---------- */
  SC.aide.page({titre: 'Sauvegardes et restauration', texte: 'Bouton « ⚙ Sauvegardes et réglages » en bas (ou Ctrl+,) › Sauvegardes : une copie par jour, une toutes les 30 minutes si quelque chose a changé, une avant chaque mise à jour, dans Documents/Didail/Sauvegardes. La copie de secours quotidienne de la Vigie (menu Fichier › Dossier des données) continue aussi.'});
  SC.aide.page({titre: 'Surveiller les chantiers des autres logiciels', texte: 'Ctrl+K, puis « Surveiller les chantiers de la base commune » : chaque chantier localisé (avec GPS) dans Roseau Gestion, Atelier Bois ou PhotoMaster devient un lieu surveillé (pluie, crues, go / pas go). Les chantiers de la Vigie sont partagés automatiquement avec les autres logiciels.'});
})();
