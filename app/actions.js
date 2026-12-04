// La Vigie des Risques — actions et démarrage
'use strict';
let RESULTATS = [];

function confirmer(msg) {
  return new Promise(ok => {
    const m = $('#modal');
    m.innerHTML = `<div class="boite"><p>${esc(msg)}</p><div class="actions"><button class="btn" data-r="0">Annuler</button><button class="btn danger" data-r="1">Confirmer</button></div></div>`;
    m.hidden = false;
    m.onclick = e => { const r = e.target.dataset.r; if (r != null) { m.hidden = true; m.onclick = null; ok(r === '1'); } };
  });
}
const trouve = id => S.lieux.find(l => l.id === id);
function chantierVide() { return { typeTravaux: '', debut: isoJour(new Date()), fin: '', notes: '', journal: [], photos: [], erosion: [], seuils: { ...S.reglages.seuils } }; }

async function chargerLieu(l, { fiche = true, met = true } = {}) {
  if (!P.peutInternet()) return;
  const t = [];
  if (fiche) t.push(ficheRisques(l).catch(e => toast('Géorisques injoignable : ' + e.message, 'warn')));
  if (met) { t.push(meteo(l).catch(() => toast('Météo injoignable.', 'warn'))); t.push(crues(l).catch(() => { })); }
  await Promise.all(t);
  sauver(); rendre();
}
function creerLieu(r, type) {
  const l = { id: uid(), nom: type === 'maison' ? 'Maison' : type === 'chantier' ? 'Chantier ' + (r.commune || '') : (r.label || 'Lieu'), adresse: r.label, lat: r.lat, lon: r.lon, insee: r.insee, dep: r.dep, type };
  if (r.fiche) l.fiche = r.fiche;
  if (type === 'chantier') l.chantier = chantierVide();
  S.lieux.push(l); SEL = l.id; sauver();
  return l;
}

const A = {
  aller: el => aller(el.dataset.v),
  ouvrir: el => P.ouvrir(el.dataset.url),
  lienExt: (el, ev) => { if (MODE === 'app') { ev.preventDefault(); P.ouvrir(el.href); } },
  choisirLieu: el => { SEL = el.value; rendre(); },
  toutActualiser: () => toutActualiser(),
  voirFiche: el => { const l = trouve(el.dataset.id); if (!l) return; APERCU = l; VUE = 'lieux'; location.hash = 'lieux'; rendre(); if (!l.fiche) chargerLieu(l, { met: false }); },
  voirPluie: el => { SEL = el.dataset.id; aller('pluie'); },
  ouvrirChantier: el => { CHANTIER = el.dataset.id; SEL = el.dataset.id; aller('chantiers'); },
  fermerChantier: () => { CHANTIER = null; rendre(); },
  apercuDepuisCarte: () => { VUE = 'lieux'; location.hash = 'lieux'; rendre(); chargerLieu(APERCU, { met: false }); },
  choisirResultat: el => {
    const r = RESULTATS[+el.dataset.i], ctx = el.dataset.ctx;
    if (ctx === 'accueil') { const l = creerLieu(r, 'maison'); rendre(); chargerLieu(l); toast('Maison ajoutée.', 'ok'); }
    else if (ctx === 'chantier') { const l = creerLieu(r, 'chantier'); CHANTIER = l.id; rendre(); chargerLieu(l); toast('Chantier créé.', 'ok'); }
    else { APERCU = { id: uid(), nom: r.label, adresse: r.label, lat: r.lat, lon: r.lon, insee: r.insee, dep: r.dep, type: 'lieu' }; rendre(); chargerLieu(APERCU, { met: false }); }
  },
  enregistrerLieu: el => {
    const t = el.dataset.type, a = APERCU;
    const l = creerLieu({ label: a.adresse || a.nom, lat: a.lat, lon: a.lon, insee: a.insee || (a.fiche && a.fiche.insee), dep: a.dep, commune: a.fiche && a.fiche.commune, fiche: a.fiche }, t);
    APERCU = l; rendre(); chargerLieu(l, { fiche: !l.fiche }); toast('Lieu enregistré.', 'ok');
  },
  rafraichirFiche: el => { const l = trouve(el.dataset.id) || APERCU; chargerLieu(l, { met: false }); },
  supprimerLieu: async el => { const l = trouve(el.dataset.id); if (l && await confirmer(`Supprimer « ${l.nom} » et ses données (photos, journal) ?`)) { S.lieux = S.lieux.filter(x => x !== l); if (APERCU === l) APERCU = null; sauver(); rendre(); } },
  typeLieu: el => { const l = trouve(el.dataset.id); if (l && l.type === 'chantier' && !l.chantier) l.chantier = chantierVide(); sauver(); rendre(); },
  actuMeteo: async el => { const l = trouve(el.dataset.id); toast('Actualisation…'); await chargerLieu(l, { fiche: !l.fiche }); },
  pdfFiche: el => { const l = trouve(el.dataset.id) || APERCU; P.pdf(rapport('Fiche de risques — ' + l.nom, rapportFiche(l)), 'Fiche-risques-' + nomFichier(l.nom) + '.pdf'); },
  csvCatnat: el => { const l = trouve(el.dataset.id) || APERCU; P.fichier('CatNat-' + nomFichier(l.nom) + '.csv', csv([['Risque', 'Début', 'Fin', 'Journal officiel', 'Code'], ...l.fiche.catnat.map(c => [c.risque, c.debut, c.fin, c.jo, c.code])]), 'text/csv'); },
  csvLieux: () => P.fichier('Lieux-vigie.csv', csv([['Nom', 'Type', 'Adresse', 'Latitude', 'Longitude', 'Commune', 'Risques', 'Zone sismique', 'Argiles', 'Nb CatNat'],
    ...S.lieux.map(l => [l.nom, l.type, l.adresse, l.lat, l.lon, l.fiche && l.fiche.commune, l.fiche && l.fiche.risques.join(', '), l.fiche && l.fiche.seisme && l.fiche.seisme.zone, l.fiche && l.fiche.argile && l.fiche.argile.exposition, l.fiche && l.fiche.catnat.length])]), 'text/csv'),
  onglet: el => { ONGLET[el.dataset.o] = el.dataset.v; rendre(); },
  filtreSeisme: el => { const k = el.dataset.k; FS[k] = k === 'zone' ? el.value : +el.value; rendre(); },
  actuSeismes: async () => { toast('Chargement des séismes…'); try { await seismes(Math.max(7, FS.jours)); sauver(); } catch (e) { toast('Séismes injoignables : ' + e.message, 'warn'); } rendre(); },
  csvSeismes: () => P.fichier('Seismes.csv', csv([['Date', 'Magnitude', 'Lieu', 'Latitude', 'Longitude', 'Profondeur km'], ...S.cache.seismes.liste.map(s => [fmtDH(s.t), s.mag, s.lieu, s.lat, s.lon, s.prof])]), 'text/csv'),
  actuVolcans: async () => { toast('Chargement…'); try { await volcansActu(); sauver(); } catch (e) { toast('Bulletin injoignable : ' + e.message, 'warn'); } rendre(); },
  traduireVolcans: async () => {
    const z = $('#volc-fr'); z.innerHTML = '<p>⏳ Résumé en cours…</p>';
    try { const t = await iaDemander('Résume en français, en une liste courte (volcan, pays, ce qui se passe), ce bulletin volcanique hebdomadaire :\n\n' + S.cache.volcans.items.slice(0, 25).map(i => i.titre + ' : ' + i.texte.slice(0, 400)).join('\n'));
      z.innerHTML = `<div class="analyse"><b>🤖 Résumé IA :</b><br>${esc(t).replace(/\n/g, '<br>')}</div>`; }
    catch (e) { z.innerHTML = `<p class="muted">${e.message === 'CLE_GEMINI' ? 'Ajoutez votre clé Gemini dans Réglages.' : esc(e.message)}</p>`; }
  },
  erosionVersChantier: () => {
    const c = trouve($('#eros-ch').value); const e = EROS, K = D.sols.find(x => x.id === e.sol).k, C = D.couvertures.find(x => x.id === e.couv), Pp = D.pratiques.find(x => x.id === e.prat).p;
    const r = calculErosion({ r: e.r, k: K, pente: e.pente, longueur: e.longueur, c: C.c, p: Pp, surface: e.surface });
    (c.chantier.erosion ||= []).push({ date: new Date().toISOString(), pente: e.pente, longueur: e.longueur, couverture: C.t, a: r.a, tonnes: r.tonnes, params: { ...e } });
    sauver(); toast('Calcul enregistré dans ' + c.nom + '.', 'ok');
  },
  supJournal: el => { const c = trouve(el.dataset.id); c.chantier.journal.splice(+el.dataset.k, 1); sauver(); rendre(); },
  csvJournal: el => { const c = trouve(el.dataset.id); P.fichier('Journal-pluie-' + nomFichier(c.nom) + '.csv', csv([['Date', 'Pluie (mm)', 'Source', 'Note'], ...c.chantier.journal.map(j => [j.date, String(j.pluie).replace('.', ','), j.source === 'auto' ? 'Open-Meteo (estimation)' : 'Relevé', j.note || ''])]), 'text/csv'); },
  ajoutPhotos: async el => {
    const c = trouve(el.dataset.id); const files = [...el.files];
    for (const f of files) {
      try { const data = await reduireImage(f); c.chantier.photos.push({ id: uid(), data, date: isoJour(f.lastModified || Date.now()), quand: c.chantier.photos.length ? 'apres' : 'avant', legende: '' }); }
      catch (e) { toast(f.name + ' : ' + e.message, 'warn'); }
    }
    sauver(); rendre();
  },
  photoQuand: el => { photo(el).quand = el.value; sauver(); },
  photoDate: el => { photo(el).date = el.value; sauver(); rendre(); },
  photoLegende: el => { photo(el).legende = el.value; sauver(); },
  supPhoto: async el => { if (await confirmer('Supprimer cette photo ?')) { const c = trouve(el.dataset.id); c.chantier.photos = c.chantier.photos.filter(p => p.id !== el.dataset.p); sauver(); rendre(); } },
  analyserPhoto: async el => {
    const c = trouve(el.dataset.id), p = photo(el); el.disabled = true; el.textContent = '⏳ Analyse…';
    try {
      p.analyse = await iaDemander(`Photo d'un chantier (${c.chantier.typeTravaux || 'terrassement'}), prise ${p.quand} travaux, le ${p.date}. ${p.legende ? 'Légende : ' + p.legende + '.' : ''}
Repère les signes d'érosion ou d'instabilité (ravines, rigoles, sous-cavage, fissures de crête, sol nu, eau boueuse, arbres penchés), donne un niveau (faible, moyen, fort) et 3 actions concrètes de protection (génie végétal de préférence). Réponse courte, en français.\n\nContexte du lieu :\n${contexteLieu(c)}`, { image: dataUrlVersImage(p.data) });
      sauver();
    } catch (e) { toast(e.message === 'CLE_GEMINI' ? 'Ajoutez votre clé Gemini dans Réglages.' : 'IA : ' + e.message, 'warn'); }
    rendre();
  },
  pdfChantier: el => {
    const c = trouve(el.dataset.id), C = c.chantier, v = verdictTerrassement(c);
    const corps = `<p>${esc(c.adresse || '')} — GPS ${fmtNb(c.lat, 5)}, ${fmtNb(c.lon, 5)}<br>Travaux : ${esc(C.typeTravaux || '–')} · du ${fmtDate(C.debut)} au ${fmtDate(C.fin)}</p>${C.notes ? `<p>${esc(C.notes)}</p>` : ''}
      ${v ? `<h2>Météo de terrassement</h2><p class="n${v.niv}"><b>${v.libelle}</b> — ${v.raisons.map(esc).join(' ; ')}</p>` : ''}
      ${c.meteo ? `<table><tr><th>Tombé 24 h</th><th>48 h</th><th>72 h</th><th>7 j</th><th>30 j</th><th>Prévu 24 h</th><th>48 h</th></tr><tr>${['p24', 'p48', 'p72', 'p7j', 'p30j', 'n24', 'n48'].map(k => `<td>${fmtNb(c.meteo.cumul[k])} mm</td>`).join('')}</tr></table><p class="muted">Open-Meteo, ${fmtDH(c.meteo.date)}.</p>` : ''}
      ${c.fiche ? '<h2>Risques de la commune</h2>' + rapportFiche(c) : ''}
      ${C.journal.length ? `<h2>Journal de pluie</h2><table><tr><th>Date</th><th>Pluie</th><th>Source</th><th>Note</th></tr>${C.journal.slice(0, 60).map(j => `<tr><td>${fmtDate(j.date)}</td><td>${fmtNb(j.pluie)} mm</td><td>${j.source === 'auto' ? 'Open-Meteo (estim.)' : 'Relevé'}</td><td>${esc(j.note || '')}</td></tr>`).join('')}</table>` : ''}
      ${C.erosion && C.erosion.length ? `<h2>Calculs d’érosion (estimations)</h2><table><tr><th>Date</th><th>Pente</th><th>Couverture</th><th>Perte</th></tr>${C.erosion.map(e => `<tr><td>${fmtDate(e.date)}</td><td>${e.pente} % / ${e.longueur} m</td><td>${esc(e.couverture)}</td><td>${fmtNb(e.a, 1)} t/ha/an</td></tr>`).join('')}</table>` : ''}
      ${C.photos.length ? `<h2>Photos</h2>${[...C.photos].sort((a, b) => (a.date || '').localeCompare(b.date || '')).map(p => `<div style="display:inline-block;width:47%;vertical-align:top;margin:4px"><img src="${p.data}" style="max-width:100%"><br><b>${esc(p.quand)}</b> — ${fmtDate(p.date)} ${esc(p.legende || '')}${p.analyse ? `<br><i>Estimation IA :</i> ${esc(p.analyse)}` : ''}</div>`).join('')}` : ''}`;
    P.pdf(rapport('Rapport de chantier — ' + c.nom, corps), 'Rapport-' + nomFichier(c.nom) + '.pdf');
  },
  pdfFamille: () => {
    const pl = S.famille.plan, L = [['refuge', 'Pièce refuge'], ['rassemblementProche', 'Rassemblement proche'], ['rassemblementLoin', 'Rassemblement éloigné'], ['contactExterieur', 'Contact hors région'], ['ecoles', 'Écoles'], ['coupureEau', 'Couper l’eau'], ['coupureGaz', 'Couper le gaz'], ['coupureElec', 'Couper l’électricité'], ['animaux', 'Animaux'], ['besoins', 'Besoins particuliers'], ['autres', 'Autres consignes']];
    const corps = `<h2>Notre plan</h2><table>${L.map(([k, t]) => `<tr><th>${t}</th><td>${esc(pl[k] || '')}</td></tr>`).join('')}</table>
      <h2>Numéros d’urgence</h2><table>${D.numeros.map(n => `<tr><th>${n.n}</th><td>${esc(n.t)}</td></tr>`).join('')}${(S.famille.contacts || []).map(c => `<tr><th>${esc(c.tel)}</th><td>${esc(c.nom)}</td></tr>`).join('')}</table>
      <h2>Kit d’urgence</h2><ul>${D.kit.map(k => `<li>${S.famille.kit[k.id] ? '☑' : '☐'} ${esc(k.t)}</li>`).join('')}</ul>
      <h2>Bons réflexes</h2>${D.risques.map(r => `<p><b>${r.icone} ${esc(r.nom)}</b></p><ul>${r.reflexes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}`;
    P.pdf(rapport('Plan familial de mise en sûreté', corps), 'Plan-familial.pdf');
  },
  modeSimple: () => { S.reglages.modeSimple = !S.reglages.modeSimple; SIMPLE = null; QUIZ = null; if (S.reglages.modeSimple) VUE = 'accueil'; else if (VUE === 'apprendre') VUE = 'famille'; sauver(); rendre(); },
  profilActif: el => { S.profilActif = el.dataset.id; QUIZ = null; sauver(); rendre(); },
  ajoutProfil: () => { S.profils.push({ id: uid(), nom: 'Nouveau', avatar: '🙂', enfant: false }); sauver(); rendre(); },
  supProfil: async el => { if (S.profils.length < 2) return toast('Il faut au moins un profil.', 'warn'); if (await confirmer('Supprimer ce profil ?')) { S.profils = S.profils.filter(p => p.id !== el.dataset.id); if (S.profilActif === el.dataset.id) S.profilActif = S.profils[0].id; sauver(); rendre(); } },
  kit: el => { S.famille.kit[el.dataset.k] = el.checked; sauver(); rendre(); },
  ajoutContact: () => { (S.famille.contacts ||= []).push({ nom: '', tel: '' }); sauver(); rendre(); },
  supContact: el => { S.famille.contacts.splice(+el.dataset.k, 1); sauver(); rendre(); },
  simpleRisque: el => { SIMPLE = el.dataset.id; rendre(); },
  simpleNumeros: () => { SIMPLE = '__num'; rendre(); },
  simpleRetour: () => { SIMPLE = null; QUIZ = null; VUE = 'accueil'; rendre(); },
  filtreFrise: el => { ONGLET.frise = el.value; rendre(); },
  iaImage: async el => { const f = el.files[0]; if (!f) return; IA_IMG = await reduireImage(f, 1024); rendre(); },
  iaSansImage: () => { IA_IMG = null; rendre(); },
  iaEffacer: () => { S.ia.historique = []; sauver(); rendre(); },
  exporter: () => P.fichier(`Vigie-sauvegarde-${isoJour(new Date())}.json`, JSON.stringify(S, null, 1), 'application/json'),
  importer: async el => {
    const f = el.files[0]; if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (j.format !== 'vigie-des-risques') throw new Error('ce fichier n’est pas une sauvegarde de La Vigie des Risques');
      if (!await confirmer(`Remplacer les données actuelles par la sauvegarde du ${fmtDH(j.modifie || j.cree)} (${(j.lieux || []).length} lieux) ?`)) return;
      S = fusion(etatVide(), j); sauver(); SEL = null; APERCU = null; CHANTIER = null; rendre(); toast('Sauvegarde importée.', 'ok');
    } catch (e) { toast('Import impossible : ' + e.message, 'err'); }
  },
  copierSauvegarde: async () => { try { await navigator.clipboard.writeText(JSON.stringify(S)); toast('Sauvegarde copiée dans le presse-papiers.', 'ok'); } catch { toast('Copie refusée par le navigateur.', 'warn'); } },
  dossierDonnees: () => window.vigie.dossierDonnees(),
  verifMaj: async () => { MAJ = await verifierMaj(false); if (MAJ) aller('accueil'); }
};
const photo = el => trouve(el.dataset.id).chantier.photos.find(p => p.id === el.dataset.p);
const nomFichier = s => String(s || 'lieu').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w-]+/g, '-').slice(0, 40);

/* ---------- formulaires ---------- */
const FORMS = {
  async chercher(f) {
    const q = f.q.value.trim(), z = $('#res-' + f.dataset.ctx); if (!q) return;
    z.innerHTML = '<p>⏳ Recherche…</p>';
    try {
      RESULTATS = await geocoder(q);
      z.innerHTML = RESULTATS.length ? `<ul class="resultats">${RESULTATS.map((r, i) => `<li><button class="btn" data-a="choisirResultat" data-ctx="${f.dataset.ctx}" data-i="${i}">📍 ${esc(r.label)}</button></li>`).join('')}</ul>` : '<p class="muted">Aucun résultat.</p>';
    } catch (e) { z.innerHTML = `<p class="muted">Recherche impossible (${esc(e.message)}). Vérifiez la connexion.</p>`; }
  },
  journal(f) {
    const c = trouve(f.dataset.id), d = f.date.value;
    const e = c.chantier.journal.find(x => x.date === d);
    const val = { date: d, pluie: +String(f.pluie.value).replace(',', '.'), source: 'releve', note: f.note.value };
    if (e) Object.assign(e, val); else c.chantier.journal.push(val);
    c.chantier.journal.sort((a, b) => b.date.localeCompare(a.date)); sauver(); rendre();
  },
  async ia(f) {
    const q = f.q.value.trim(); if (!q && !IA_IMG) return;
    const l = lieuSel(), img = IA_IMG;
    S.ia.historique.push({ role: 'moi', texte: q || 'Analyse cette photo.', image: img });
    IA_IMG = null; IA_BUSY = true; rendre();
    try {
      const hist = S.ia.historique.slice(-8, -1).map(m => (m.role === 'moi' ? 'Utilisateur : ' : 'Assistant : ') + m.texte).join('\n');
      const t = await iaDemander(`Données du lieu choisi :\n${contexteLieu(l) || 'aucun lieu'}\n\n${hist ? 'Conversation précédente :\n' + hist + '\n\n' : ''}Question : ${q || 'Analyse cette photo (risques naturels, érosion, stabilité).'}`, { image: img ? dataUrlVersImage(img) : null });
      S.ia.historique.push({ role: 'ia', texte: t });
    } catch (e) { S.ia.historique.push({ role: 'ia', texte: e.message === 'CLE_GEMINI' ? 'Ajoutez votre clé Gemini dans Réglages.' : 'Erreur : ' + e.message }); }
    S.ia.historique = S.ia.historique.slice(-40).map((m, i, a) => i < a.length - 6 ? { ...m, image: undefined } : m);
    IA_BUSY = false; sauver(); rendre();
    const fil = $('#fil'); if (fil) fil.scrollTop = fil.scrollHeight;
  }
};

/* ---------- événements ---------- */
const CHANGE_A = new Set(['choisirLieu', 'filtreSeisme', 'ajoutPhotos', 'photoQuand', 'photoDate', 'photoLegende', 'kit', 'filtreFrise', 'iaImage', 'importer']);
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a; if (CHANGE_A.has(a)) return;
  if (A[a]) { if (el.tagName === 'BUTTON' || el.tagName === 'g') ev.preventDefault(); A[a](el, ev); }
});
document.addEventListener('change', ev => {
  const el = ev.target;
  if (el.dataset.a && CHANGE_A.has(el.dataset.a)) return A[el.dataset.a](el, ev);
  if (el.dataset.bind) { lier(el); if (el.dataset.apres) (A[el.dataset.apres] || rendre)(el); return; }
  const f = el.closest('form[data-form="erosion"], form[data-form="berge"]');
  if (f) {
    const n = el.name;
    if (n === 'region') { EROS.region = el.value; const r = D.regionsR.find(x => x.id === el.value); if (r) EROS.r = r.r; }
    else if (['sol', 'couv', 'prat'].includes(n)) EROS[n] = el.value;
    else { EROS[n] = Math.max(0, +String(el.value).replace(',', '.')) || 0; if (n === 'r') EROS.region = 'perso'; }
    rendre();
  }
});
document.addEventListener('input', ev => { const el = ev.target; if (el.dataset.bind && el.tagName !== 'SELECT' && el.type !== 'checkbox') lier(el); });
function lier(el) {
  let v = el.type === 'checkbox' ? el.checked : el.value;
  if (el.dataset.num !== undefined) v = +String(v).replace(',', '.') || 0;
  if (el.dataset.boolSel !== undefined) v = v === 'true';
  setP(S, el.dataset.bind, v); sauver();
}
document.addEventListener('submit', ev => { const f = ev.target; if (f.dataset.form && FORMS[f.dataset.form]) { ev.preventDefault(); FORMS[f.dataset.form](f); } else if (f.dataset.form) ev.preventDefault(); });
window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (v && v !== VUE && VUES.some(x => x[0] === v)) { VUE = v; if (v !== 'chantiers') CHANTIER = null; rendre(); } });
window.addEventListener('online', rendre); window.addEventListener('offline', rendre);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => S.reglages.theme === 'auto' && rendre());

/* ---------- démarrage ---------- */
async function demarrer() {
  const d = await P.charger();
  S = fusion(etatVide(), d);
  const v = location.hash.slice(1); if (VUES.some(x => x[0] === v)) VUE = v; else if (VUES.some(x => x[0] === S.reglages.accueil)) VUE = S.reglages.accueil;
  rendre();
  if (MODE === 'app') {
    if (S.reglages.majAuto) verifierMaj(true).then(m => { if (m) { MAJ = m; rendre(); } });
    const der = S.lieux.map(l => l.meteo ? new Date(l.meteo.date).getTime() : 0);
    if (navigator.onLine && (S.lieux.length && Math.min(...der) < Date.now() - 3600e3 || !S.cache.seismes)) toutActualiser();
  }
}
window.A = A;
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', demarrer); else demarrer();
