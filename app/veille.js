// La Vigie des Risques 2.0 — veille, alertes, bulletin, mode crise, partage, comparateur, radar, réglages
'use strict';

/* ================= ALERTES ================= */
function minutes(hhmm) { const m = String(hhmm || '').match(/(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; }
function enSilence(d = new Date()) {
  const a = minutes(S.reglages.silenceDebut), b = minutes(S.reglages.silenceFin); if (a == null || b == null || a === b) return false;
  const n = d.getHours() * 60 + d.getMinutes();
  return a > b ? (n >= a || n < b) : (n >= a && n < b);
}
const COULEURS_VIG = ['', 'verte', 'jaune', 'orange', 'rouge'];
function detecterAlertes() {
  const T = S.reglages.alertesTypes, E = S.etatAlertes, vus = new Set(), nouvelles = [];
  const pousser = (cle, niveau, type, lieu, titre, texte) => {
    vus.add(cle);
    if (niveau > (E[cle] || 0)) {
      const a = { id: uid(), date: new Date().toISOString(), cle, type, niveau, lieuId: lieu ? lieu.id : null, titre, texte, lu: false };
      S.historique.unshift(a); nouvelles.push(a);
    }
    E[cle] = niveau;
  };
  for (const l of S.lieux) {
    const v = verdictTerrassement(l);
    if (T.chantier && l.type === 'chantier' && v && v.niv >= 3) pousser('ch-' + l.id, v.niv, 'chantier', l, l.nom, (v.niv >= 4 ? 'seuil rouge : ' : 'prudence : ') + v.raisons[0]);
    if (T.riviere && l.crues) l.crues.stations.forEach(s => {
      const cm = s.v6 != null ? Math.round(s.v6 * 100) : 0;
      if (cm >= S.reglages.seuilRiviere) pousser('riv-' + s.code, cm >= 2 * S.reglages.seuilRiviere ? 4 : 3, 'riviere', l, s.riviere || s.nom, `monte de ${cm} cm en 6 h (station ${s.nom})`);
    });
    const f = l.meteo && l.meteo.feu[0];
    if (T.feu && f && f.niveau >= 3) pousser('feu-' + l.id, f.niveau, 'feu', l, l.nom, `danger de feu ${NIV[f.niveau].toLowerCase()} (estimation)`);
    if (T.gel && l.type === 'chantier' && l.meteo && l.meteo.frise) {
      const t = l.meteo.frise.slice(0, 8).map(x => x.tmin).filter(x => x != null);
      if (t.length && Math.min(...t) <= 0) pousser('gel-' + l.id, 2, 'gel', l, l.nom, `gel prévu dans les 24 h (${fmtNb(Math.min(...t))} °C)`);
    }
  }
  if (T.vigilance && S.cache.vigilance) {
    [...new Set(S.lieux.map(depDe).filter(Boolean))].forEach(dep => {
      const v = S.cache.vigilance.deps[dep];
      if (v && v.max >= 3) pousser(`vig-${dep}-${isoJour(new Date())}`, v.max, 'vigilance', null, 'Météo-France', `vigilance ${COULEURS_VIG[v.max]} ${v.phen.map(p => p.nom.toLowerCase()).join(', ')} — département ${dep}`);
    });
  }
  if (T.seisme && S.cache.seismes) {
    S.cache.seismes.liste.filter(s => s.t >= Date.now() - 2 * 864e5 && s.mag >= S.reglages.seuilSeisme).forEach(s => {
      const proches = S.lieux.map(l => ({ l, d: distKm(l.lat, l.lon, s.lat, s.lon) })).filter(x => x.d <= S.reglages.rayon).sort((a, b) => a.d - b.d);
      if (proches.length) pousser('sq-' + s.id, s.mag >= 5 ? 4 : 3, 'seisme', proches[0].l, 'Séisme M ' + fmtNb(s.mag), `${s.lieu || ''}, à ${fmtNb(proches[0].d, 0)} km de ${proches[0].l.nom}`);
    });
  }
  Object.keys(E).forEach(k => { if (!vus.has(k) && !k.startsWith('sq-') && !k.startsWith('vig-')) delete E[k]; });
  const sq = Object.keys(E).filter(k => k.startsWith('sq-') || k.startsWith('vig-')); if (sq.length > 400) sq.slice(0, sq.length - 400).forEach(k => delete E[k]);
  S.historique = S.historique.slice(0, 500);
  if (MODE === 'app' && window.vigie.notifier) {
    const aNotifier = nouvelles.filter(a => !enSilence() || a.niveau >= 4);
    aNotifier.slice(0, 3).forEach(a => window.vigie.notifier({ titre: 'La Vigie des Risques', texte: (a.titre ? a.titre + ' : ' : '') + a.texte }));
    if (aNotifier.length > 3) window.vigie.notifier({ titre: 'La Vigie des Risques', texte: `${aNotifier.length - 3} autre(s) alerte(s) : ouvrez la Vigie.` });
  }
  majTray();
  return nouvelles;
}
function majTray() { if (MODE === 'app' && window.vigie.etatTray) window.vigie.etatTray(nonLues() > 0); }
const TYPES_ALERTE = { chantier: 'Chantier', riviere: 'Rivière', vigilance: 'Vigilance', seisme: 'Séisme', feu: 'Feu', gel: 'Gel', arret: 'Arrêt de chantier', constat: 'Constat', reprise: 'Reprise', decision: 'Décision équipe', note: 'Note' };

let FA = { lieu: 'tous', type: 'tous' };
function vue_alertes() {
  const L = S.historique.filter(a => (FA.lieu === 'tous' || a.lieuId === FA.lieu) && (FA.type === 'tous' || a.type === FA.type));
  const jours = {}; L.forEach(a => (jours[isoJour(a.date)] ||= []).push(a));
  return `<header class="titre"><h1>Alertes et historique</h1><div class="actions"><button class="btn" data-a="toutLu" ${nonLues() ? '' : 'disabled'}>Tout marquer comme lu</button><button class="btn" data-a="csvHistorique">⬇️ CSV</button></div></header>
  <section class="carte-bloc"><h2>Ajouter au journal</h2><form class="ligne" data-form="noteJournal">
    <select name="lieu" required>${S.lieux.map(l => `<option value="${l.id}">${esc(l.nom)}</option>`).join('')}</select>
    <select name="type"><option value="arret">Arrêt de chantier</option><option value="reprise">Reprise</option><option value="constat">Constat (ravine, fissure…)</option><option value="note">Note</option></select>
    <input name="texte" placeholder="Ce qui s’est passé…" required><button class="btn prim">Ajouter</button></form>
    <p class="muted petit">Le journal garde toutes les alertes, arrêts et constats : utile pour justifier un retard ou une demande d’avenant.</p></section>
  <div class="actions filtres"><select data-a="filtreAlerte" data-k="lieu"><option value="tous">Tous les lieux</option>${S.lieux.map(l => `<option value="${l.id}" ${FA.lieu === l.id ? 'selected' : ''}>${esc(l.nom)}</option>`).join('')}</select>
    <select data-a="filtreAlerte" data-k="type"><option value="tous">Tous les types</option>${Object.entries(TYPES_ALERTE).map(([k, t]) => `<option value="${k}" ${FA.type === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
  ${L.length ? Object.entries(jours).map(([j, as]) => `<section class="carte-bloc"><h3>${new Date(j + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h3>
    <ul class="fil">${as.map(a => { const l = trouveLieu(a.lieuId); return `<li class="${a.lu ? '' : 'non-lu'}"><span class="heure">${new Date(a.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span><i class="point n${a.niveau}"></i>
      <span><span class="chip mini">${TYPES_ALERTE[a.type] || a.type}</span> ${a.titre ? `<b>${esc(a.titre)}</b> — ` : ''}${esc(a.texte)}${l && a.titre !== l.nom ? ` <small class="muted">(${esc(l.nom)})</small>` : ''}</span>
      <button class="btn mini danger droite-auto" data-a="supAlerte" data-id="${a.id}" aria-label="Supprimer">✕</button></li>`; }).join('')}</ul></section>`).join('') : vide('Aucune alerte avec ces filtres.')}`;
}

/* ================= MODE CRISE ================= */
let CRISE = null;
function risqueCourant() {
  const a = S.historique.find(x => x.niveau >= 3 && Date.now() - new Date(x.date) < 2 * 864e5);
  return a ? ({ chantier: 'pluie', riviere: 'inondation', vigilance: /orage|pluie|crue/i.test(a.texte) ? 'inondation' : /vent|vague|submersion/i.test(a.texte) ? 'submersion' : /avalanche/i.test(a.texte) ? 'avalanche' : 'inondation', seisme: 'seisme', feu: 'feu', gel: 'pluie' }[a.type] || 'inondation') : 'inondation';
}
function ouvrirCrise(r) { CRISE = r || risqueCourant(); const z = $('#crise'); z.hidden = false; z.innerHTML = criseHTML(); document.body.classList.add('en-crise'); }
function fermerCrise() { CRISE = null; const z = $('#crise'); z.hidden = true; z.innerHTML = ''; document.body.classList.remove('en-crise'); }
function criseHTML() {
  const r = D.risques.find(x => x.id === CRISE) || D.risques[0], pl = S.famille.plan, kit = S.famille.kit;
  const ligne = (t, v) => v ? `<div class="crise-plan"><span>${t}</span><b>${esc(v)}</b></div>` : '';
  return `<div class="crise-boite" role="dialog" aria-modal="true" aria-label="Mode crise">
    <header class="crise-tete"><div>${ico('alerte', 30)}<h1>MODE CRISE</h1></div><button class="btn" data-a="fermerCrise">${ico('fermer', 16)} Fermer</button></header>
    <nav class="crise-risques">${D.risques.map(x => `<button class="${x.id === r.id ? 'actif' : ''}" data-a="criseRisque" data-id="${x.id}">${x.icone} ${esc(x.nom)}</button>`).join('')}</nav>
    <div class="crise-corps">
      <section class="crise-consignes" style="--c:${r.couleur}"><h2>${r.icone} ${esc(r.nom)} : ce que je fais</h2><ol>${r.reflexes.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <p class="crise-officiel">Suivez toujours les consignes des autorités : radio, mairie, préfecture, FR-Alert.</p></section>
      <aside class="crise-cote">
        <div class="crise-nums">${D.numeros.slice(0, 4).map(n => `<div><b>${n.n}</b><span>${esc(n.t)}</span></div>`).join('')}</div>
        <section><h3>Notre plan familial</h3>${ligne('Pièce refuge', pl.refuge)}${ligne('Rassemblement proche', pl.rassemblementProche)}${ligne('Rassemblement éloigné', pl.rassemblementLoin)}${ligne('Contact hors région', pl.contactExterieur)}${ligne('Couper le gaz', pl.coupureGaz)}${ligne('Couper l’électricité', pl.coupureElec)}${ligne('Couper l’eau', pl.coupureEau)}
          ${!pl.refuge && !pl.rassemblementProche ? '<p>Plan familial pas encore rempli (rubrique Famille et maison).</p>' : ''}</section>
        <section><h3>Kit d’urgence</h3><ul class="crise-kit">${D.kit.slice(0, 10).map(k => `<li><label><input type="checkbox" data-a="kit" data-k="${k.id}" ${kit[k.id] ? 'checked' : ''}> ${esc(k.t)}</label></li>`).join('')}</ul></section>
        ${(S.famille.contacts || []).filter(c => c.tel).length ? `<section><h3>Mes contacts</h3>${S.famille.contacts.filter(c => c.tel).map(c => ligne(c.nom, c.tel)).join('')}</section>` : ''}
      </aside></div></div>`;
}

/* ================= BULLETIN DU MATIN ================= */
function bulletinHTML() {
  const auj = new Date(), h24 = S.historique.filter(a => Date.now() - new Date(a.date) < 864e5 && a.niveau >= 2);
  const lignes = S.lieux.map(l => { const v = verdictTerrassement(l), m = l.meteo, cr = tendanceCrue(l), g = prochainGo(l), f = m && m.feu[0];
    return `<tr><td><b>${esc(l.nom)}</b><br><span class="muted">${esc(l.type === 'chantier' ? (l.chantier.typeTravaux || 'chantier') : l.type)}</span></td>
      <td class="n${v && l.type === 'chantier' ? v.niv : 1}"><b>${l.type === 'chantier' && v ? v.libelle : '—'}</b></td><td>${m ? fmtNb(m.cumul.p72) + ' mm' : '–'}</td><td>${m ? fmtNb(m.cumul.n24) + ' mm' : '–'}</td>
      <td>${cr ? esc(cr.texte) : '—'}</td><td>${f ? NIV[f.niveau] : '–'}</td><td>${l.type === 'chantier' ? (g ? new Date(g).toLocaleString('fr-FR', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : 'pas sous 72 h') : '—'}</td></tr>`; }).join('');
  const vigs = S.cache.vigilance ? [...new Set(S.lieux.map(depDe))].map(d => ({ d, v: S.cache.vigilance.deps[d] })).filter(x => x.v && x.v.max >= 2) : [];
  const corps = `<p>${auj.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · données actualisées le ${fmtDH(S.derniereActu)}</p>
    ${vigs.length ? `<h2>Vigilance Météo-France</h2><ul>${vigs.map(x => `<li class="n${x.v.max}"><b>Département ${x.d} : ${COULEURS_VIG[x.v.max]}</b> ${x.v.phen.map(p => p.nom).join(', ')}</li>`).join('')}</ul>` : ''}
    <h2>Mes lieux</h2><table><tr><th>Lieu</th><th>Terrassement</th><th>Tombé 72 h</th><th>Prévu 24 h</th><th>Rivière</th><th>Feu (estim.)</th><th>Prochain créneau go</th></tr>${lignes}</table>
    <h2>Alertes des dernières 24 h</h2>${h24.length ? `<ul>${h24.map(a => `<li class="n${a.niveau}">${new Date(a.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} — ${a.titre ? '<b>' + esc(a.titre) + '</b> : ' : ''}${esc(a.texte)}</li>`).join('')}</ul>` : '<p>Aucune.</p>'}`;
  return rapport('Bulletin du matin — ' + auj.toLocaleDateString('fr-FR'), corps);
}
function texteBulletin() {
  return S.lieux.map(l => { const v = verdictTerrassement(l); return `• ${l.nom} : ${l.type === 'chantier' && v ? v.libelle : 'rien à signaler'}${l.meteo ? ` (pluie 72 h : ${fmtNb(l.meteo.cumul.p72)} mm, prévu 24 h : ${fmtNb(l.meteo.cumul.n24)} mm)` : ''}`; }).join('\n');
}
async function genererBulletin(auto) {
  const html = bulletinHTML(), nom = `Bulletin-${isoJour(new Date())}.pdf`;
  if (MODE !== 'app') return P.pdf(html, nom);
  const chemin = await window.vigie.pdfAuto(html, nom);
  S.dernierBulletin = isoJour(new Date()); sauver();
  const R = S.reglages;
  if (R.bulletinMail && R.smtpUser && R.smtpPass) {
    const r = await window.vigie.envoyerMail({ user: R.smtpUser, pass: R.smtpPass, a: [R.bulletinMail], sujet: 'La Vigie des Risques — bulletin du ' + new Date().toLocaleDateString('fr-FR'), texte: 'Bulletin du matin\n\n' + texteBulletin() + '\n\nLe bulletin complet est en pièce jointe.', pdfChemin: chemin });
    if (!r.ok) toast('Bulletin enregistré, mais le mail n’est pas parti : ' + r.erreur, 'warn');
  }
  if (auto) window.vigie.notifier({ titre: 'La Vigie des Risques', texte: 'Le bulletin du matin est prêt.' });
  else toast('Bulletin enregistré dans le dossier des bulletins.', 'ok');
}

/* ================= PLANIFICATION (application) ================= */
async function tic() {
  if (MODE !== 'app' || !navigator.onLine || !S.lieux.length) return;
  const R = S.reglages, age = S.derniereActu ? Date.now() - new Date(S.derniereActu) : Infinity;
  if (R.veilleFond && age >= R.frequence * 60e3) await toutActualiser({ silencieux: true });
  const n = new Date(), h = minutes(R.bulletinHeure);
  if (R.bulletinActif && h != null && n.getHours() * 60 + n.getMinutes() >= h && S.dernierBulletin !== isoJour(n)) {
    if (Date.now() - new Date(S.derniereActu || 0) > 30 * 60e3) await toutActualiser({ silencieux: true });
    try { await genererBulletin(true); } catch (e) { console.error(e); }
  }
}
if (MODE === 'app') {
  setInterval(tic, 60e3); setTimeout(tic, 15e3);
  if (window.vigie.surCommande) window.vigie.surCommande(c => {
    if (c === 'actualiser') toutActualiser(); else if (c === 'crise') ouvrirCrise(); else if (c.startsWith('aller:')) { fermerCrise(); aller(c.slice(6)); }
  });
}

/* ================= PARTAGE AVEC L'ÉQUIPE ================= */
let PARTAGE = null;
function ouvrirPartage(id) {
  const l = trouveLieu(id), v = verdictTerrassement(l), g = prochainGo(l);
  const dec = !v ? 'travaille' : v.niv >= 4 ? 'reporte' : v.niv === 3 ? 'precautions' : 'travaille';
  PARTAGE = { id, dec, dest: Object.fromEntries(S.reglages.equipe.map((e, i) => [i, !!e.email])) };
  PARTAGE.texte = messagePartage(l, dec, v, g);
  afficherPartage();
}
const nomChantier = l => /^chantier\b/i.test(l.nom) ? l.nom : 'Chantier ' + l.nom;
const DECISIONS = { travaille: 'On travaille', precautions: 'On travaille avec précautions', reporte: 'On reporte' };
function messagePartage(l, dec, v, g) {
  return `${nomChantier(l)} — décision du ${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} : ${DECISIONS[dec]}.
${v ? 'Raisons : ' + v.raisons.join(' ; ') + '.' : ''}${l.meteo ? `\nPluie tombée 72 h : ${fmtNb(l.meteo.cumul.p72)} mm · prévue 24 h : ${fmtNb(l.meteo.cumul.n24)} mm.` : ''}${g ? `\nProchain créneau favorable : ${new Date(g).toLocaleString('fr-FR', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}.` : ''}

${(S.profils.find(p => p.id === 'didier') || S.profils[0]).nom}`;
}
function afficherPartage() {
  const l = trouveLieu(PARTAGE.id), R = S.reglages, peutMail = MODE === 'app' && R.smtpUser && R.smtpPass;
  const m = $('#modal'); m.hidden = false;
  m.innerHTML = `<div class="boite large" role="dialog" aria-modal="true" aria-label="Partager avec l’équipe"><h2>Bulletin pour l’équipe — ${esc(l.nom)}</h2>
    <div class="choix-dec">${Object.entries(DECISIONS).map(([k, t]) => `<label class="${PARTAGE.dec === k ? 'actif' : ''}"><input type="radio" name="dec" value="${k}" data-a="partageDec" ${PARTAGE.dec === k ? 'checked' : ''}> ${t}</label>`).join('')}</div>
    <label class="petit muted">Message</label><textarea id="partage-texte" rows="8">${esc(PARTAGE.texte)}</textarea>
    <h3>Destinataires</h3>${R.equipe.length ? `<div class="dests">${R.equipe.map((e, i) => `<label><input type="checkbox" data-a="partageDest" data-i="${i}" ${PARTAGE.dest[i] ? 'checked' : ''} ${e.email ? '' : 'disabled'}> ${esc(e.nom || e.email || '?')} <small class="muted">${esc(e.email || 'pas d’adresse')}</small></label>`).join('')}</div>` : '<p class="muted petit">Ajoutez votre équipe dans Réglages → Général.</p>'}
    ${!peutMail && MODE === 'app' ? '<p class="muted petit">Pour l’envoi direct par mail, renseignez votre adresse Gmail et un mot de passe d’application (Réglages → Alertes et notifications).</p>' : ''}
    <div class="actions"><button class="btn" data-a="fermerPartage">Annuler</button><button class="btn" data-a="copierPartage">📋 Copier le texte</button><button class="btn" data-a="pdfPartage">📄 PDF</button>${peutMail ? '<button class="btn prim" data-a="envoyerPartage">Envoyer par mail</button>' : ''}</div></div>`;
}
function logDecision() {
  const l = trouveLieu(PARTAGE.id);
  S.historique.unshift({ id: uid(), date: new Date().toISOString(), type: 'decision', niveau: PARTAGE.dec === 'reporte' ? 3 : PARTAGE.dec === 'precautions' ? 2 : 1, lieuId: l.id, titre: l.nom, texte: DECISIONS[PARTAGE.dec] + ' (bulletin équipe)', lu: true });
  sauver();
}
const htmlPartage = () => rapport('Bulletin d’équipe — ' + trouveLieu(PARTAGE.id).nom, `<p style="white-space:pre-wrap;font-size:14px">${esc($('#partage-texte').value)}</p>`);

/* ================= COMPARATEUR AVANT / APRÈS ================= */
let COMP = null;
function ouvrirComparateur(id) {
  const ph = [...trouveLieu(id).chantier.photos].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  if (ph.length < 2) return toast('Il faut au moins deux photos.', 'warn');
  COMP = { id, a: (ph.find(p => p.quand === 'avant') || ph[0]).id, b: ([...ph].reverse().find(p => p.quand === 'apres') || ph[ph.length - 1]).id, pos: 50 };
  afficherComparateur();
}
function afficherComparateur() {
  const ph = trouveLieu(COMP.id).chantier.photos, A = ph.find(p => p.id === COMP.a), B = ph.find(p => p.id === COMP.b);
  const opt = sel => ph.map(p => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${fmtDate(p.date)} · ${p.quand} ${esc(p.legende || '')}</option>`).join('');
  const m = $('#modal'); m.hidden = false;
  m.innerHTML = `<div class="boite tres-large" role="dialog" aria-modal="true" aria-label="Comparateur avant après"><div class="entre"><h2>Avant / après</h2><button class="btn" data-a="fermerModal">${ico('fermer', 16)} Fermer</button></div>
    <div class="ligne"><label class="petit">Photo de gauche <select data-a="compChoix" data-k="a">${opt(COMP.a)}</select></label><label class="petit">Photo de droite <select data-a="compChoix" data-k="b">${opt(COMP.b)}</select></label></div>
    <div class="comparateur"><img src="${B.data}" alt="Après"><img id="comp-a" src="${A.data}" alt="Avant" style="clip-path:inset(0 ${100 - COMP.pos}% 0 0)"><div id="comp-ligne" style="left:${COMP.pos}%"></div>
      <span class="comp-lab g">${fmtDate(A.date)}</span><span class="comp-lab d">${fmtDate(B.date)}</span></div>
    <input type="range" id="comp-range" min="0" max="100" value="${COMP.pos}" aria-label="Position du curseur" style="width:100%"></div>`;
}

/* ================= RADAR DE PLUIE (carte) ================= */
let RADAR = null;
const _vueCarte = vue_carte, _apresCarte = apresCarte;
vue_carte = () => _vueCarte().replace('<label><input type="checkbox" data-couche="seismes" checked> Séismes récents</label>',
  '<label><input type="checkbox" data-couche="seismes" checked> Séismes récents</label><label><input type="checkbox" data-couche="radar"> Radar de pluie animé</label><p class="petit" id="radar-heure"></p>');
apresCarte = () => {
  _apresCarte();
  const cb = $('[data-couche="radar"]'); if (!cb || !CARTE) return;
  cb.onchange = async () => {
    arreterRadar();
    if (!cb.checked) return;
    try {
      const j = await P.json('https://api.rainviewer.com/public/weather-maps.json');
      const fr = [...((j.radar || {}).past || []), ...((j.radar || {}).nowcast || [])];
      if (!fr.length) throw new Error('aucune image');
      const carte = CARTE;
      RADAR = { couches: fr.map(f => ({ t: f.time * 1000, c: L.tileLayer(j.host + f.path + '/256/{z}/{x}/{y}/2/1_1.png', { opacity: 0, maxNativeZoom: 7, maxZoom: 18, attribution: 'RainViewer' }).addTo(carte) })), i: 0 };
      RADAR.timer = setInterval(() => {
        if (!RADAR || !CARTE) return arreterRadar();
        RADAR.couches.forEach((x, k) => x.c.setOpacity(k === RADAR.i ? 0.65 : 0));
        const z = $('#radar-heure'); if (z) z.textContent = 'Radar : ' + new Date(RADAR.couches[RADAR.i].t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + (RADAR.couches[RADAR.i].t > Date.now() ? ' (prévision)' : '');
        RADAR.i = (RADAR.i + 1) % RADAR.couches.length;
      }, 700);
    } catch (e) { cb.checked = false; toast('Radar indisponible : ' + e.message, 'warn'); }
  };
};
function arreterRadar() { if (!RADAR) return; clearInterval(RADAR.timer); RADAR.couches.forEach(x => { try { x.c.remove(); } catch { } }); RADAR = null; }

/* ================= CHANTIER : frise, partage, comparateur, historique ================= */
const _chDet = chantierDetail;
chantierDetail = c => {
  let h = _chDet(c);
  h = h.replace(`<button class="btn prim" data-a="pdfChantier" data-id="${c.id}">📄 Rapport PDF</button>`,
    `<button class="btn" data-a="comparer" data-id="${c.id}" ${c.chantier.photos.length < 2 ? 'disabled' : ''}>Avant / après</button><button class="btn" data-a="pdfChantier" data-id="${c.id}">Rapport PDF</button><button class="btn prim" data-a="partager" data-id="${c.id}">Envoyer le bulletin à l’équipe</button>`);
  const g = prochainGo(c);
  h = h.replace('<section class="carte-bloc"><h2>🌧️ Journal de pluie</h2>', `<section class="carte-bloc"><div class="entre"><h2>Les 72 prochaines heures</h2><span class="petit muted">${g ? 'Prochain créneau go : <b>' + new Date(g).toLocaleString('fr-FR', { weekday: 'long', hour: '2-digit', minute: '2-digit' }) + '</b>' : 'Pas de créneau go dans les 72 h'}</span></div>${friseHTML(c.meteo && c.meteo.frise, 110)}</section>
    <section class="carte-bloc"><h2>🌧️ Journal de pluie</h2>`);
  const hist = S.historique.filter(a => a.lieuId === c.id).slice(0, 15);
  h += `<section class="carte-bloc"><div class="entre"><h2>Historique du chantier</h2><a href="#alertes" data-a="historiqueLieu" data-id="${c.id}">Tout voir</a></div>
    <form class="ligne" data-form="noteJournal"><input type="hidden" name="lieu" value="${c.id}"><select name="type"><option value="arret">Arrêt de chantier</option><option value="reprise">Reprise</option><option value="constat">Constat</option><option value="note">Note</option></select><input name="texte" placeholder="Ce qui s’est passé…" required><button class="btn prim">Ajouter</button></form>
    ${hist.length ? `<ul class="fil">${hist.map(a => `<li><span class="heure">${fmtDate(a.date)}</span><i class="point n${a.niveau}"></i><span><span class="chip mini">${TYPES_ALERTE[a.type] || a.type}</span> ${esc(a.texte)}</span></li>`).join('')}</ul>` : '<p class="muted petit">Rien pour l’instant.</p>'}</section>`;
  return h;
};

/* ================= RÉGLAGES ================= */
let REG = 'alertes';
const REG_RUBS = [['general', 'Général'], ['lieux', 'Lieux et seuils'], ['alertes', 'Alertes et notifications'], ['sources', 'Sources de données et clés'], ['ia', 'Intelligence artificielle'], ['affichage', 'Affichage'], ['famille', 'Famille et profils'], ['sauvegarde', 'Sauvegarde et mises à jour'], ['apropos', 'À propos']];
const ACCENTS = [['#C8641E', 'Chantier (orange)'], ['#2E7D4F', 'Trail (vert)'], ['#2F6FB3', 'Famille (bleu)'], ['#6D4AA0', 'Savoirs (violet)']];
function champ(k, t, type = 'text', extra = '', aide = '') { return `<label>${t}<input type="${type}" data-bind="reglages.${k}" value="${esc(S.reglages[k] ?? '')}" ${extra}>${aide ? `<small class="muted">${aide}</small>` : ''}</label>`; }
function bascule(k, t, sous, apres = '') { return `<label class="bascule"><span><b>${t}</b>${sous ? `<br><small class="muted">${sous}</small>` : ''}</span><input type="checkbox" data-bind="reglages.${k}" ${apres ? `data-apres="${apres}"` : ''} ${getP(S, 'reglages.' + k) ? 'checked' : ''}></label>`; }
function segment(k, opts) { return `<div class="segment">${opts.map(([v, t]) => `<button class="${S.reglages[k] === v ? 'actif' : ''}" data-a="regValeur" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`; }
function vue_reglages() {
  const R = S.reglages;
  const rubs = {
    general: () => `<section class="carte-bloc"><h3>Démarrage</h3><div class="formu">
        <label>Page d’accueil<select data-bind="reglages.accueil">${VUES.map(v => `<option value="${v[0]}" ${R.accueil === v[0] ? 'selected' : ''}>${v[2]}</option>`).join('')}</select></label></div>
        ${MODE === 'app' ? bascule('demarrage', 'Lancer la Vigie au démarrage de l’ordinateur', 'Elle démarre discrètement près de l’horloge pour surveiller dès le matin.', 'configVeille') : ''}</section>
      <section class="carte-bloc"><h3>Mon équipe</h3><p class="muted petit">Les personnes qui reçoivent le bulletin d’un chantier.</p>
        ${R.equipe.map((e, i) => `<div class="ligne"><input data-bind="reglages.equipe.${i}.nom" value="${esc(e.nom || '')}" placeholder="Nom"><input type="email" data-bind="reglages.equipe.${i}.email" value="${esc(e.email || '')}" placeholder="Adresse mail"><button class="btn mini danger" data-a="supEquipe" data-i="${i}" aria-label="Retirer">✕</button></div>`).join('')}
        <button class="btn" data-a="ajoutEquipe">+ Ajouter une personne</button></section>`,
    lieux: () => `<section class="carte-bloc"><h3>Seuils de pluie par défaut pour le terrassement (mm)</h3><div class="formu quatre">
        ${['o72|Orange 72 h', 'r72|Rouge 72 h', 'o24|Orange prévu 24 h', 'r24|Rouge prévu 24 h'].map(x => { const [k, t] = x.split('|'); return `<label>${t}<input type="number" data-num data-bind="reglages.seuils.${k}" value="${R.seuils[k]}"></label>`; }).join('')}</div>
        <p class="muted petit">Chaque chantier peut avoir ses propres seuils (rubrique Mes chantiers).</p></section>
      <section class="carte-bloc"><h3>Autres seuils</h3><div class="formu">${champ('seuilRiviere', 'Rivière : alerte si elle monte de (cm en 6 h)', 'number', 'data-num min="1"')}${champ('seuilSeisme', 'Séisme : magnitude minimale d’alerte', 'number', 'data-num step="0.5" min="1"')}${champ('rayon', 'Rayon de surveillance des séismes (km)', 'number', 'data-num min="10"')}${champ('magMin', 'Magnitude minimale affichée', 'number', 'data-num step="0.5"')}</div></section>
      <section class="carte-bloc"><h3>Mes lieux</h3><ul class="liste">${S.lieux.map(l => `<li>${esc(l.nom)} <small class="muted">(${l.type})</small></li>`).join('') || '<li class="muted">Aucun</li>'}</ul><a href="#lieux">Gérer les lieux</a></section>`,
    alertes: () => `<section class="carte-bloc sans-pad-v">
        ${bascule('veilleFond', 'Veille en arrière-plan', 'Icône près de l’horloge : l’application reste active fenêtre fermée et actualise toute seule.', 'configVeille')}
        <label class="bascule"><span><b>Vérifier les données toutes les</b></span><select data-bind="reglages.frequence" data-num>${[15, 30, 60, 180].map(m => `<option value="${m}" ${+R.frequence === m ? 'selected' : ''}>${m < 60 ? m + ' minutes' : m / 60 + ' heure' + (m > 60 ? 's' : '')}</option>`).join('')}</select></label>
        <label class="bascule"><span><b>Heures silencieuses</b><br><small class="muted">Pas de notification, sauf niveau rouge.</small></span><input type="time" data-bind="reglages.silenceDebut" value="${esc(R.silenceDebut)}"> à <input type="time" data-bind="reglages.silenceFin" value="${esc(R.silenceFin)}"></label>
        <label class="bascule"><span><b>Bulletin du matin</b><br><small class="muted">PDF enregistré chaque jour à cette heure${MODE === 'app' ? ', et envoyé par mail si l’adresse est remplie' : ''}.</small></span><input type="time" data-bind="reglages.bulletinHeure" value="${esc(R.bulletinHeure)}"><input type="checkbox" data-bind="reglages.bulletinActif" aria-label="Bulletin actif" ${R.bulletinActif ? 'checked' : ''}></label></section>
      <section class="carte-bloc"><h3>Me prévenir quand…</h3><div class="grille-coches">
        ${[['chantier', 'un chantier passe en orange ou rouge'], ['riviere', `une rivière monte de plus de ${R.seuilRiviere} cm en 6 h`], ['vigilance', 'une vigilance Météo-France orange ou rouge touche mes lieux'], ['seisme', `un séisme M ≥ ${fmtNb(R.seuilSeisme)} à moins de ${R.rayon} km`], ['feu', 'le danger de feu devient élevé'], ['gel', 'du gel est prévu sur un chantier']].map(([k, t]) => `<label><input type="checkbox" data-bind="reglages.alertesTypes.${k}" ${R.alertesTypes[k] ? 'checked' : ''}> ${t}</label>`).join('')}</div></section>
      <section class="carte-bloc"><h3>Envoi par mail (bulletin du matin et bulletins d’équipe)</h3><div class="formu">
        ${champ('bulletinMail', 'Adresse qui reçoit le bulletin du matin', 'email')}${champ('smtpUser', 'Votre adresse Gmail d’envoi', 'email')}${champ('smtpPass', 'Mot de passe d’application Gmail', 'password', 'autocomplete="off"')}</div>
        <p class="muted petit">Le mot de passe d’application se crée sur <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener" data-a="lienExt">myaccount.google.com/apppasswords</a> (la validation en deux étapes doit être active). Ce n’est pas votre mot de passe Gmail habituel.</p>
        <div class="actions"><button class="btn" data-a="bulletinMaintenant">Générer le bulletin maintenant</button>${MODE === 'app' ? '<button class="btn" data-a="dossierBulletins">Ouvrir le dossier des bulletins</button>' : ''}</div></section>
      <section class="carte-bloc"><h3>Aperçu de la notification</h3><div class="notif-apercu">${LOGO(30)}<div><b>La Vigie des Risques</b><br>Chantier : seuil rouge atteint (42 mm en 72 h).</div></div>
        ${MODE === 'app' ? '<button class="btn prim" data-a="testNotif">Envoyer une notification de test</button>' : '<p class="muted petit">Les notifications fonctionnent dans l’application installée.</p>'}</section>`,
    sources: () => `<section class="carte-bloc"><div class="entre"><h3>État des sources</h3>${P.peutInternet() ? '<button class="btn" data-a="testerSources">Tout tester</button>' : ''}</div>
        <ul class="sources">${SOURCES.filter(([k]) => k !== 'api-adresse').map(([, nom]) => { const s = S.sources[nom]; return `<li><i class="point ${s ? (s.ok ? 'ok' : 'ko') : ''}"></i>${nom}<span class="droite-auto muted petit">${s ? (s.ok ? (s.ms < 1000 ? s.ms + ' ms' : fmtNb(s.ms / 1000, 1) + ' s') : 'erreur : ' + esc((s.msg || '').slice(0, 40))) : 'pas encore testé'}</span></li>`; }).join('')}</ul></section>
      <section class="carte-bloc"><h3>Clés (gratuites)</h3><div class="formu">${champ('mfKey', 'Clé Météo-France « Vigilance » (facultative)', 'password', 'autocomplete="off"')}${champ('georisquesToken', 'Jeton Géorisques (facultatif)', 'password', 'autocomplete="off"')}</div>
        <p class="muted petit">Météo-France : compte sur <a href="https://portail-api.meteofrance.fr" target="_blank" rel="noopener" data-a="lienExt">portail-api.meteofrance.fr</a>, abonnement à « Données Publiques Vigilance », puis « API Key ». Les autres sources n’ont besoin d’aucune clé.</p></section>`,
    ia: () => `<section class="carte-bloc"><div class="formu">${champ('geminiKey', 'Clé Google Gemini', 'password', 'autocomplete="off"')}${champ('geminiModel', 'Modèle Gemini')}</div>
        <p class="muted petit">Clé gratuite sur <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" data-a="lienExt">aistudio.google.com/apikey</a>. Sur la page Claude, l’IA passe par Claude.</p></section>`,
    affichage: () => `<section class="carte-bloc"><div class="reg-ligne"><span>Thème</span>${segment('theme', [['clair', 'Clair'], ['sombre', 'Sombre'], ['auto', 'Auto']])}</div>
        <div class="reg-ligne"><span>Taille du texte</span>${segment('tailleTexte', [['normal', 'Normal'], ['grand', 'Grand'], ['tres-grand', 'Très grand']])}</div>
        <div class="reg-ligne"><span>Couleur de la suite</span><div class="ligne">${ACCENTS.map(([c, t]) => `<button class="pastille-couleur ${R.accent === c ? 'actif' : ''}" style="background:${c}" data-a="regValeur" data-k="accent" data-v="${c}" aria-label="${t}" title="${t}"></button>`).join('')}</div></div></section>`,
    famille: () => `<section class="carte-bloc"><p>Les profils (noms, avatars, niveaux du quiz), le plan familial et le kit d’urgence se règlent dans la rubrique Famille et maison.</p><a class="btn" href="#famille">Ouvrir Famille et maison</a>
        <div class="reg-ligne"><span>Mode enfants à grosses images</span><button class="btn" data-a="modeSimple">Activer</button></div></section>`,
    sauvegarde: () => `<section class="carte-bloc"><h3>Sauvegarde</h3><p>${MODE === 'app' ? 'Enregistrement automatique sur cet ordinateur, avec une copie de secours par jour (10 gardées).' : 'Sur cette page, les données restent dans ce navigateur : exportez pour les garder.'}</p>
        <div class="actions"><button class="btn prim" data-a="exporter">⬇️ Exporter (JSON)</button><label class="btn">⬆️ Importer<input type="file" accept=".json,application/json" hidden data-a="importer"></label><button class="btn" data-a="copierSauvegarde">📋 Copier</button><button class="btn" data-a="csvLieux">⬇️ Lieux en CSV</button>${MODE === 'app' ? '<button class="btn" data-a="dossierDonnees">📂 Dossier des données</button>' : ''}</div></section>
      <section class="carte-bloc"><h3>Mises à jour</h3><p>Dépôt GitHub : <a href="https://github.com/${DEPOT}" target="_blank" rel="noopener" data-a="lienExt">${DEPOT}</a> — compatible Relais.</p>
        <label class="bascule"><span><b>Vérifier au démarrage</b></span><input type="checkbox" data-bind="reglages.majAuto" ${R.majAuto ? 'checked' : ''}></label>${P.peutInternet() ? '<button class="btn" data-a="verifMaj">Vérifier maintenant</button>' : ''}</section>`,
    apropos: () => `<section class="carte-bloc"><div class="ligne">${LOGO(56)}<div><h3 style="margin:0">La Vigie des Risques ${VERSION}</h3><span class="muted">Suite Chantier · par Didier Beltran</span></div></div>
        <ul class="liste petit"><li>Géorisques (MTE, BRGM) · Open-Meteo · Hub’Eau / Vigicrues · Météo-France · CSEM et USGS · Smithsonian GVP · IGN Géoplateforme · RainViewer</li></ul>
        <p class="petit">Les estimations (indice feu, érosion, IA, pluie passée) sont signalées. La Vigie ne remplace pas les alertes officielles : FR-Alert, préfecture, mairie, Vigicrues, Météo-France.</p></section>`
  };
  return `<header class="titre"><h1>Réglages</h1><span class="muted">Version ${VERSION}</span></header>
  <div class="reglages"><nav class="reg-nav" aria-label="Rubriques des réglages">${REG_RUBS.map(([k, t]) => `<button class="${REG === k ? 'actif' : ''}" data-a="regRub" data-v="${k}">${t}</button>`).join('')}</nav>
  <div class="reg-contenu"><h2>${REG_RUBS.find(r => r[0] === REG)[1]}</h2>${rubs[REG]()}</div></div>`;
}
async function testerSources() {
  const R = S.reglages, t = [
    GR + 'zonage_sismique?latlon=5.398,43.876', 'https://api.open-meteo.com/v1/forecast?latitude=43.9&longitude=5.4&hourly=temperature_2m&forecast_days=1',
    'https://hubeau.eaufrance.fr/api/v2/hydrometrie/referentiel/stations?size=1&format=json', 'https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=1',
    'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_week.geojson', 'https://volcano.si.edu/news/WeeklyVolcanoRSS.xml',
    'https://data.geopf.fr/geocodage/search?q=apt&limit=1', 'https://api.rainviewer.com/public/weather-maps.json', `https://api.github.com/repos/${DEPOT}`];
  const jobs = t.map(u => P.fetch(u, { headers: u.startsWith(GR) ? grHeaders() : undefined }).catch(() => null));
  if (R.mfKey) jobs.push(vigilance().catch(() => null));
  if (R.geminiKey) jobs.push(P.fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(R.geminiKey)).catch(() => null));
  toast('Test des sources…'); await Promise.all(jobs); sauver(); rendre();
}

/* ================= RECHERCHE GLOBALE ================= */
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && CRISE) fermerCrise();
  if (ev.target.id !== 'recherche-globale' || ev.key !== 'Enter') return;
  const q = ev.target.value.trim().toLowerCase(); if (!q) return;
  const l = S.lieux.find(x => (x.nom + ' ' + (x.adresse || '') + ' ' + ((x.fiche && x.fiche.commune) || '')).toLowerCase().includes(q));
  ev.target.value = '';
  if (l) { if (l.type === 'chantier') { CHANTIER = l.id; aller('chantiers'); } else A.voirFiche({ dataset: { id: l.id } }); return; }
  aller('lieux');
  const f = $('form[data-form=chercher]'); if (f) { f.q.value = q; f.requestSubmit(); }
});
document.addEventListener('input', ev => {
  if (ev.target.id !== 'comp-range' || !COMP) return;
  COMP.pos = +ev.target.value; const a = $('#comp-a'), l = $('#comp-ligne');
  if (a) a.style.clipPath = `inset(0 ${100 - COMP.pos}% 0 0)`; if (l) l.style.left = COMP.pos + '%';
});

/* ================= ACTIONS ================= */
['filtreAlerte', 'partageDec', 'partageDest', 'compChoix'].forEach(a => CHANGE_A.add(a));
Object.assign(A, {
  choisirAcc: el => { SEL_ACC = el.dataset.id; SEL_ACC_MAIN = true; rendre(); },
  periode: el => { PERIODE = el.dataset.v; rendre(); },
  crise: () => ouvrirCrise(), fermerCrise: () => fermerCrise(),
  criseRisque: el => { CRISE = el.dataset.id; $('#crise').innerHTML = criseHTML(); },
  toutLu: () => { S.historique.forEach(a => a.lu = true); sauver(); majTray(); rendre(); },
  supAlerte: el => { S.historique = S.historique.filter(a => a.id !== el.dataset.id); sauver(); rendre(); },
  filtreAlerte: el => { FA[el.dataset.k] = el.value; rendre(); },
  historiqueLieu: el => { FA = { lieu: el.dataset.id, type: 'tous' }; },
  csvHistorique: () => P.fichier('Historique-alertes.csv', csv([['Date', 'Heure', 'Lieu', 'Type', 'Niveau', 'Titre', 'Texte'], ...S.historique.map(a => [fmtDate(a.date), new Date(a.date).toLocaleTimeString('fr-FR'), (trouveLieu(a.lieuId) || {}).nom || '', TYPES_ALERTE[a.type] || a.type, NIV[a.niveau] || a.niveau, a.titre || '', a.texte])]), 'text/csv'),
  partager: el => ouvrirPartage(el.dataset.id),
  partageDec: el => { const l = trouveLieu(PARTAGE.id); PARTAGE.dec = el.value; PARTAGE.texte = messagePartage(l, el.value, verdictTerrassement(l), prochainGo(l)); afficherPartage(); },
  partageDest: el => { PARTAGE.dest[el.dataset.i] = el.checked; },
  fermerPartage: () => { $('#modal').hidden = true; PARTAGE = null; },
  fermerModal: () => { $('#modal').hidden = true; COMP = null; },
  copierPartage: async () => { try { await navigator.clipboard.writeText($('#partage-texte').value); logDecision(); toast('Texte copié : collez-le dans un SMS ou WhatsApp.', 'ok'); } catch { toast('Copie refusée.', 'warn'); } },
  pdfPartage: () => { P.pdf(htmlPartage(), 'Bulletin-equipe-' + nomFichier(trouveLieu(PARTAGE.id).nom) + '.pdf'); logDecision(); },
  envoyerPartage: async () => {
    const R = S.reglages, a = R.equipe.filter((e, i) => PARTAGE.dest[i] && e.email).map(e => e.email);
    if (!a.length) return toast('Cochez au moins un destinataire avec une adresse.', 'warn');
    const l = trouveLieu(PARTAGE.id), texte = $('#partage-texte').value;
    const r = await window.vigie.envoyerMail({ user: R.smtpUser, pass: R.smtpPass, a, sujet: `${nomChantier(l)} — ${DECISIONS[PARTAGE.dec]}`, texte });
    if (r.ok) { logDecision(); $('#modal').hidden = true; toast(`Bulletin envoyé à ${a.length} personne(s).`, 'ok'); rendre(); } else toast('Envoi impossible : ' + r.erreur, 'err');
  },
  comparer: el => ouvrirComparateur(el.dataset.id),
  compChoix: el => { COMP[el.dataset.k] = el.value; afficherComparateur(); },
  regRub: el => { REG = el.dataset.v; rendre(); },
  regValeur: el => { const k = el.dataset.k; S.reglages[k] = el.dataset.v; sauver(); rendre(); },
  configVeille: () => { if (MODE === 'app' && window.vigie.configVeille) window.vigie.configVeille({ fond: !!S.reglages.veilleFond, demarrage: !!S.reglages.demarrage }); rendre(); },
  ajoutEquipe: () => { S.reglages.equipe.push({ nom: '', email: '' }); sauver(); rendre(); },
  supEquipe: el => { S.reglages.equipe.splice(+el.dataset.i, 1); sauver(); rendre(); },
  testNotif: () => window.vigie.notifier({ titre: 'La Vigie des Risques', texte: 'Ceci est une notification de test : tout fonctionne.' }),
  bulletinMaintenant: () => genererBulletin(false),
  dossierBulletins: () => window.vigie.dossierBulletins(),
  testerSources: () => testerSources()
});
FORMS.noteJournal = f => {
  const l = trouveLieu(f.lieu.value), t = f.type.value;
  S.historique.unshift({ id: uid(), date: new Date().toISOString(), type: t, niveau: t === 'arret' ? 3 : t === 'constat' ? 2 : 1, lieuId: l.id, titre: l.nom, texte: f.texte.value, lu: true });
  sauver(); rendre(); toast('Ajouté au journal.', 'ok');
};
if (MODE === 'app' && window.vigie.configVeille) setTimeout(() => window.vigie.configVeille({ fond: !!S.reglages.veilleFond, demarrage: !!S.reglages.demarrage }), 1500);
