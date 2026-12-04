// La Vigie des Risques — interface
'use strict';
const D = window.VIGIE_DATA;
let VUE = 'accueil', SEL = null, OCCUPE = false, MAJ = null, APERCU = null, CHANTIER = null, ONGLET = {}, QUIZ = null, CARTE = null;

const VUES = [
  ['accueil', 'maison', 'Poste de veille', 'Veille'], ['carte', 'carte', 'Carte', 'Veille'], ['alertes', 'cloche', 'Alertes', 'Veille'],
  ['chantiers', 'chantier', 'Mes chantiers', 'Terrain'], ['lieux', 'repere', 'Fiche d’un lieu', 'Terrain'], ['pluie', 'pluie', 'Pluies et crues', 'Terrain'],
  ['erosion', 'montagne', 'Érosion et berges', 'Terrain'], ['feu', 'flamme', 'Feux de forêt', 'Terrain'], ['seismes', 'seisme', 'Séismes et volcans', 'Terrain'],
  ['famille', 'famille', 'Famille et maison', 'Famille et savoir'], ['apprendre', 'chapeau', 'Apprendre et quiz', 'Famille et savoir'],
  ['livres', 'livre', 'Bibliothèque', 'Famille et savoir'], ['ia', 'robot', 'Assistant IA', 'Famille et savoir'], ['reglages', 'engrenage', 'Réglages', 'bas']
];
const ICO_P = {
  maison: '<path d="M3 11 12 4l9 7v9H3z"/>', carte: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  cloche: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  chantier: '<path d="M2 20h20M5 20V9l7-5 7 5v11"/><path d="M9 20v-6h6v6"/>', repere: '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  pluie: '<path d="M7 16a4 4 0 0 1 .5-8A6 6 0 0 1 19 9a4 4 0 0 1-1 7.9"/><path d="M8 19v2M12 18v3M16 19v2"/>', montagne: '<path d="m3 20 7-12 4 6 3-4 4 10z"/>',
  flamme: '<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-4 7-1-1-2-2-2-4-2 2-3 5-3 9 0 4 3 7 7 7z"/>', seisme: '<path d="M2 12h4l2-5 3 10 3-8 2 3h6"/>',
  famille: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="10" r="2.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15 20c0-2 1-4 3-4s3 2 3 4"/>',
  chapeau: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>', livre: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  robot: '<rect x="4" y="7" width="16" height="12" rx="3"/><path d="M12 3v4M9 13h.01M15 13h.01"/>', engrenage: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  loupe: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', alerte: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>', actu: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  enfant: '<circle cx="12" cy="7" r="3"/><path d="M7 21v-5a5 5 0 0 1 10 0v5"/>', fermer: '<path d="M6 6l12 12M18 6 6 18"/>'
};
const ico = (n, t = 18) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO_P[n] || ''}</svg>`;
const LOGO = (t = 36, alerte) => `<svg width="${t}" height="${t}" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="var(--accent)"/><path d="M32 11 L44 49 H20 Z" fill="none" stroke="#FFF" stroke-width="4" stroke-linejoin="round"/><circle cx="32" cy="23" r="4" fill="#FFF"/><path d="M10 54 q5.5-4.5 11 0 t11 0 t11 0 t11 0" fill="none" stroke="#FFF" stroke-width="3.5" stroke-linecap="round"/>${alerte ? '<circle cx="54" cy="10" r="9" fill="#E74C3C" stroke="#13232A" stroke-width="3"/>' : ''}</svg>`;


/* ---------- chemins de données ---------- */
const getP = (o, p) => p.split('.').reduce((x, k) => x == null ? x : x[k], o);
function setP(o, p, v) { const k = p.split('.'); const last = k.pop(); const t = k.reduce((x, c) => (x[c] ??= {}), o); t[last] = v; }

/* ---------- petits composants ---------- */
const pastille = (niv, txt) => `<span class="pastille n${niv || 0}">${esc(txt)}</span>`;
const source = (txt, date, type = 'officiel') => `<div class="source ${type}">${type === 'estimation' ? '⚠️ Estimation' : type === 'prevision' ? '📡 Prévision' : '✅ Donnée officielle'} — ${esc(txt)}${date ? ' · ' + fmtDH(date) : ''}</div>`;
const vide = (txt, btn = '') => `<div class="vide"><p>${txt}</p>${btn}</div>`;
const lieuOpt = (types) => {
  const L = S.lieux.filter(l => !types || types.includes(l.type));
  if (!L.length) return '';
  if (!SEL || !L.find(l => l.id === SEL)) SEL = L[0].id;
  return `<label class="sel-lieu">Lieu : <select data-a="choisirLieu">${L.map(l => `<option value="${l.id}" ${l.id === SEL ? 'selected' : ''}>${l.type === 'maison' ? '🏠' : l.type === 'chantier' ? '🚧' : '📍'} ${esc(l.nom)}</option>`).join('')}</select></label>`;
};
const lieuSel = () => S.lieux.find(l => l.id === SEL);
const iconeRisque = lib => {
  const s = (lib || '').toLowerCase();
  if (s.includes('inond') || s.includes('crue') || s.includes('nappe')) return '🌊';
  if (s.includes('séisme') || s.includes('seisme') || s.includes('sism')) return '🫨';
  if (s.includes('feu') || s.includes('incendie')) return '🔥';
  if (s.includes('argile') || s.includes('sécheresse') || s.includes('secheresse')) return '🧱';
  if (s.includes('mouvement') || s.includes('glissement') || s.includes('éboulement') || s.includes('cavit') || s.includes('effondrement') || s.includes('boue')) return '⛰️';
  if (s.includes('submersion') || s.includes('tempête') || s.includes('vent') || s.includes('cyclone')) return '🌬️';
  if (s.includes('avalanche')) return '🏔️';
  if (s.includes('volcan')) return '🌋';
  if (s.includes('radon')) return '☢️';
  if (s.includes('rupture') || s.includes('barrage')) return '🚧';
  return '⚠️';
};
function barres(data, { h = 160, max, coupe } = {}) {
  if (!data.length) return '';
  const w = 640, bw = w / data.length, mx = max || Math.max(5, ...data.map(d => d.v));
  const bars = data.map((d, i) => {
    const bh = Math.max(0, (d.v / mx) * (h - 48));
    return `<g><rect x="${i * bw + 3}" y="${h - 20 - bh}" width="${bw - 6}" height="${bh}" rx="3" class="${d.cls || ''}"><title>${esc(d.titre || '')}</title></rect>
      ${d.v >= 0.5 ? `<text x="${i * bw + bw / 2}" y="${h - 24 - bh}" text-anchor="middle" class="bv">${fmtNb(d.v, 0)}</text>` : ''}
      ${data.length <= 12 || i % 2 === 0 ? `<text x="${i * bw + bw / 2}" y="${h - 5}" text-anchor="middle" class="bl">${esc(d.l)}</text>` : ''}</g>`;
  }).join('');
  const ligne = coupe != null ? `<line x1="${coupe * bw}" x2="${coupe * bw}" y1="0" y2="${h - 18}" class="coupe"/><text x="${coupe * bw - 4}" y="10" text-anchor="end" class="bl">passé ◂</text><text x="${coupe * bw + 4}" y="10" class="bl">▸ prévu</text>` : '';
  return `<svg viewBox="0 0 ${w} ${h}" class="graph" role="img">${bars}${ligne}</svg>`;
}
function courbe(serie, { h = 50, w = 180 } = {}) {
  if (!serie || serie.length < 2) return '';
  const xs = serie.map(p => p[0]), ys = serie.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys) || 1;
  const pts = serie.map(p => `${((p[0] - x0) / (x1 - x0 || 1) * w).toFixed(1)},${(h - 4 - (p[1] - y0) / ((y1 - y0) || 1) * (h - 8)).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${w} ${h}" class="spark"><polyline points="${pts}"/></svg>`;
}

/* ---------- carte schématique (hors ligne) ---------- */
function carteSVG(points, { w = 520, h = 540 } = {}) {
  const lon0 = -5.3, lon1 = 9.7, lat0 = 41.2, lat1 = 51.2, k = Math.cos(46.5 * Math.PI / 180);
  const sx = w / ((lon1 - lon0) * k), sy = h / (lat1 - lat0), s = Math.min(sx, sy);
  const X = lon => ((lon - lon0) * k * s), Y = lat => (h - (lat - lat0) * s);
  const contours = (window.FRANCE_CONTOUR || []).map(r => `<path d="M${r.map(([a, b]) => X(a).toFixed(1) + ',' + Y(b).toFixed(1)).join('L')}Z" class="pays"/>`).join('');
  const pts = points.filter(p => p.lon >= lon0 && p.lon <= lon1 && p.lat >= lat0 && p.lat <= lat1).map(p =>
    `<g class="pt ${p.cls || ''}" ${p.action ? `data-a="${p.action}" data-id="${p.id}"` : ''}><circle cx="${X(p.lon).toFixed(1)}" cy="${Y(p.lat).toFixed(1)}" r="${p.r || 6}"/>${p.label ? `<text x="${(X(p.lon) + 9).toFixed(1)}" y="${(Y(p.lat) + 4).toFixed(1)}">${esc(p.label)}</text>` : ''}<title>${esc(p.titre || p.label || '')}</title></g>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" class="carte-svg">${contours}${pts}</svg>`;
}

/* ---------- rendu général ---------- */
function nonLues() { return (S.historique || []).filter(a => !a.lu && a.niveau >= 3).length; }
function rendre() {
  const R = S.reglages;
  document.documentElement.dataset.theme = R.theme === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'sombre' : 'clair') : R.theme;
  document.documentElement.style.setProperty('--accent', R.accent || '#C8641E');
  appliquerZoom();
  document.body.classList.toggle('simple', !!R.modeSimple);
  const p = S.profils.find(x => x.id === S.profilActif) || S.profils[0];
  $('#profil').innerHTML = esc(p.avatar);
  $('#profil').title = 'Profil : ' + p.nom;
  const nl = nonLues();
  let grp = '';
  $('#nav').innerHTML = VUES.filter(v => v[3] !== 'bas').map(([id, ic, t, g]) => {
    const tete = g !== grp ? `<div class="nav-groupe">${esc(g)}</div>` : ''; grp = g;
    return `${tete}<a href="#${id}" class="${VUE === id ? 'actif' : ''}">${ico(ic)}<span>${t}</span>${id === 'alertes' && nl ? `<b class="pastille-nav">${nl}</b>` : ''}</a>`;
  }).join('');
  $('#nav-bas').innerHTML = `<a href="#reglages" class="${VUE === 'reglages' ? 'actif' : ''}">${ico('engrenage')}<span>Réglages</span></a>`;
  $('#logo').innerHTML = LOGO(36, nl > 0);
  $('#btn-actu').hidden = !P.peutInternet();
  $('#btn-actu').disabled = OCCUPE;
  $('#btn-actu').innerHTML = ico('actu', 16) + (OCCUPE ? 'Actualisation…' : 'Actualiser');
  etatBarre();
  if (CARTE && VUE !== 'carte') { try { CARTE.remove(); } catch { } CARTE = null; }
  const f = window['vue_' + VUE] || vue_accueil;
  $('#vue').innerHTML = R.modeSimple ? vue_simple() : f();
  $('#vue').scrollTop = 0;
  if (VUE === 'carte' && !R.modeSimple) apresCarte();
}
let _zoom = null;
function appliquerZoom() {
  const z = { normal: 1, grand: 1.12, 'tres-grand': 1.25 }[S.reglages.tailleTexte] || 1;
  if (z === _zoom) return; _zoom = z;
  if (MODE === 'app' && window.vigie.zoom) window.vigie.zoom(z); else document.body.style.zoom = z === 1 ? '' : z;
}
function etatBarre() {
  const z = $('#etat'); if (!z) return;
  const src = Object.values(S.sources || {}), ok = src.filter(s => s.ok).length;
  const prochaine = S.derniereActu ? new Date(new Date(S.derniereActu).getTime() + S.reglages.frequence * 60e3) : null;
  const h = d => d ? new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '–';
  z.innerHTML = MODE === 'claude'
    ? `<span>Page Claude · mode réduit</span><span>Données de la dernière sauvegarde importée${S.derniereActu ? ' · ' + fmtDH(S.derniereActu) : ''}</span><span class="d">v${VERSION}</span>`
    : `<span><i class="point ${src.length ? (ok === src.length ? 'ok' : 'ko') : ''}"></i>${src.length ? `${ok} source${ok > 1 ? 's' : ''} sur ${src.length} joignable${src.length > 1 ? 's' : ''}` : 'Sources pas encore testées'}</span>
       <span>${navigator.onLine ? 'En ligne' : 'Hors ligne'}</span>
       <span>Dernière actualisation ${h(S.derniereActu)}${S.reglages.veilleFond ? ' · prochaine ' + h(prochaine) : ''}</span>
       <span>Notifications : ${S.reglages.veilleFond ? 'actives' : 'coupées'}</span>
       <span class="d">Sauvegarde automatique${S.modifie ? ' · ' + h(S.modifie) : ''}</span><span>v${VERSION}</span>`;
}
function aller(v) { VUE = v; if (location.hash !== '#' + v) location.hash = v; rendre(); }

/* ================= 1. POSTE DE VEILLE ================= */
let PERIODE = 'jour', SEL_ACC = null, SEL_ACC_MAIN = false;
function pireLieu(l) {
  const v = verdictTerrassement(l), cr = tendanceCrue(l), f = l.meteo && l.meteo.feu[0];
  const vig = S.cache.vigilance && S.cache.vigilance.deps[depDe(l)];
  return Math.max(1, l.type === 'chantier' && v ? v.niv : 1, cr ? cr.niv : 1, f ? f.niveau : 1, vig ? vig.max : 1);
}
function pastilleVerdict(l) {
  if (l.type !== 'chantier') return '<span class="muted">—</span>';
  const v = verdictTerrassement(l); return v ? pastille(v.niv, v.libelle) : '<span class="muted">pas de météo</span>';
}
function vue_accueil() {
  if (!S.lieux.length) {
    return `<header class="titre"><h1>Poste de veille</h1></header>
    ${MODE === 'claude' ? `<div class="info">Page Claude en mode réduit : elle ne peut pas joindre les sites de données. Importez la sauvegarde de l’application (Réglages → Sauvegarde) pour retrouver vos lieux et les dernières données.</div>` : ''}
    <section class="carte-bloc accueil-vide"><h2>Bienvenue</h2><p>Ajoutez votre maison, puis vos chantiers. La Vigie surveillera pour chacun la pluie, les rivières, le danger de feu et les séismes, et vous préviendra dès qu’un seuil est franchi.</p>
      ${recherche('accueil')}<div id="res-accueil"></div></section>`;
  }
  const rang = l => l.type === 'chantier' ? 10 + ((verdictTerrassement(l) || {}).niv || 0) : pireLieu(l);
  const L = [...S.lieux].sort((a, b) => rang(b) - rang(a));
  if (!SEL_ACC_MAIN || !trouveLieu(SEL_ACC)) SEL_ACC = L[0].id;
  // bandeau
  const vigs = S.lieux.map(l => ({ l, v: S.cache.vigilance && S.cache.vigilance.deps[depDe(l)] })).filter(x => x.v && x.v.max >= 2).sort((a, b) => b.v.max - a.v.max);
  const arrets = S.lieux.filter(l => l.type === 'chantier' && (verdictTerrassement(l) || {}).niv >= 3);
  const nbCh = S.lieux.filter(l => l.type === 'chantier').length;
  let ban;
  if (vigs.length) { const v = vigs[0].v; ban = { n: v.max, t: `Vigilance ${['', 'verte', 'jaune', 'orange', 'rouge'][v.max]} ${v.phen.map(p => p.nom.toLowerCase()).join(', ') || ''} — département ${depDe(vigs[0].l)}` }; }
  else if (arrets.length) ban = { n: Math.max(...arrets.map(l => verdictTerrassement(l).niv)), t: `${arrets.length} chantier${arrets.length > 1 ? 's' : ''} sur ${nbCh} à surveiller aujourd’hui` };
  else ban = { n: 1, t: 'Situation calme sur tous vos lieux' };
  const sousBan = `${arrets.length ? arrets.length + ' chantier(s) en arrêt ou prudence conseillé. ' : ''}${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}${S.derniereActu ? ' · actualisé à ' + new Date(S.derniereActu).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ''}`;
  // indicateurs
  const avecM = S.lieux.filter(l => l.meteo);
  const lp = avecM.sort((a, b) => b.meteo.cumul.p72 - a.meteo.cumul.p72)[0];
  const crs = S.lieux.map(l => tendanceCrue(l)).filter(Boolean).sort((a, b) => (b.station.v6 ?? 0) - (a.station.v6 ?? 0));
  const feuMax = avecM.map(l => l.meteo.feu[0]).filter(Boolean).sort((a, b) => b.niveau - a.niveau)[0];
  const sqs = S.cache.seismes ? S.cache.seismes.liste.filter(s => s.t >= Date.now() - 7 * 864e5 && S.lieux.some(l => distKm(l.lat, l.lon, s.lat, s.lon) <= S.reglages.rayon)) : null;
  const kpi = (n, titre, val, sous) => `<div class="kpi n${n}"><span>${titre}</span><b>${val}</b><small>${sous}</small></div>`;
  const sl = lp ? ((lp.chantier && lp.chantier.seuils) || S.reglages.seuils) : null;
  const k1 = lp ? kpi(lp.meteo.cumul.p72 >= sl.r72 ? 4 : lp.meteo.cumul.p72 >= sl.o72 ? 3 : lp.meteo.cumul.p72 >= 5 ? 2 : 1, 'Pluie tombée 72 h · ' + esc(lp.nom), fmtNb(lp.meteo.cumul.p72) + ' mm', lp.meteo.cumul.p72 >= sl.r72 ? `au-dessus du seuil rouge (${sl.r72})` : `prévu 24 h : ${fmtNb(lp.meteo.cumul.n24)} mm`) : kpi(0, 'Pluie tombée 72 h', '–', 'à actualiser');
  const k2 = crs.length ? kpi(crs[0].niv, esc(crs[0].station.nom), crs[0].station.h != null ? fmtNb(crs[0].station.h, 2) + ' m' : '–', esc(crs[0].texte)) : kpi(0, 'Rivières proches', '–', 'aucune station ou à actualiser');
  const k3 = feuMax ? kpi(feuMax.niveau, 'Danger feu (estimation)', NIV[feuMax.niveau], 'calcul maison du jour') : kpi(0, 'Danger feu', '–', 'à actualiser');
  const k4 = sqs ? kpi(sqs.some(s => s.mag >= 4) ? 3 : sqs.length ? 2 : 1, `Séismes à moins de ${S.reglages.rayon} km (7 j)`, String(sqs.length), sqs.length ? 'max M ' + fmtNb(Math.max(...sqs.map(s => s.mag))) : 'rien à signaler') : kpi(0, 'Séismes proches', '–', 'à actualiser');
  // tableau
  const col = PERIODE === 'jour' ? ['Tombé 72 h', 'Prévu 24 h'] : PERIODE === '72h' ? ['Prévu 72 h', 'Prochain créneau go'] : ['Prévu 7 jours', 'Rafales max 7 j'];
  const cellules = l => {
    const m = l.meteo; if (!m) return '<td>–</td><td>–</td>';
    if (PERIODE === 'jour') return `<td><b>${fmtNb(m.cumul.p72)} mm</b></td><td>${fmtNb(m.cumul.n24)} mm</td>`;
    if (PERIODE === '72h') { const g = prochainGo(l); return `<td><b>${fmtNb((m.frise || []).reduce((t, x) => t + x.pluie, 0))} mm</b></td><td>${l.type === 'chantier' ? (g ? new Date(g).toLocaleString('fr-FR', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : 'pas dans les 72 h') : '—'}</td>`; }
    const fut = m.daily.filter(d => d.jour >= isoJour(new Date()));
    return `<td><b>${fmtNb(fut.reduce((t, d) => t + (d.pluie || 0), 0))} mm</b></td><td>${fmtNb(Math.max(...fut.map(d => d.rafales || 0)), 0)} km/h</td>`;
  };
  const lignes = L.map(l => { const cr = tendanceCrue(l), f = l.meteo && l.meteo.feu[0];
    return `<tr class="cliquable ${l.id === SEL_ACC ? 'choisi' : ''}" data-a="choisirAcc" data-id="${l.id}"><td><b>${l.type === 'maison' ? 'Maison' : esc(l.nom)}</b><small>${esc(l.type === 'chantier' ? (l.chantier.typeTravaux || 'Chantier') : l.type === 'maison' ? ((l.fiche && l.fiche.commune) || l.nom) : 'Lieu suivi')}</small></td>
      <td>${pastilleVerdict(l)}</td>${cellules(l)}<td>${cr ? esc(cr.texte) : '—'}</td><td>${f ? NIV[f.niveau] : '–'}</td></tr>`; }).join('');
  const fil = (S.historique || []).slice(0, 5);
  return `<header class="titre"><h1>Poste de veille</h1><div class="onglets" role="tablist">${[['jour', 'Aujourd’hui'], ['72h', '72 heures'], ['7j', '7 jours']].map(([k, t]) => `<button role="tab" aria-selected="${PERIODE === k}" class="${PERIODE === k ? 'actif' : ''}" data-a="periode" data-v="${k}">${t}</button>`).join('')}</div></header>
  ${MODE === 'claude' ? `<div class="info petit">Page Claude en mode réduit : données de la dernière sauvegarde importée. Les actualisations et notifications se font dans l’application.</div>` : ''}
  ${MAJ ? `<div class="info maj">Nouvelle version ${esc(MAJ.nouvelle)} disponible. <button class="btn mini" data-a="ouvrir" data-url="${esc(MAJ.url)}">Voir sur GitHub</button></div>` : ''}
  <div class="veille">
  <div class="veille-centre">
    <section class="bandeau n${ban.n}"><div class="bandeau-ic">${ico(ban.n >= 3 ? 'alerte' : 'maison', 24)}</div><div><b>${esc(ban.t)}</b><small>${esc(sousBan)}</small></div>${ban.n >= 3 ? `<button class="btn mini" data-a="crise">Voir les consignes</button>` : ''}</section>
    <section class="kpis">${k1}${k2}${k3}${k4}</section>
    <section class="carte-bloc sans-pad"><div class="bloc-tete"><h2>Mes lieux</h2><span class="muted petit">${S.lieux.length} lieu(x) surveillé(s)</span><a href="#lieux" class="droite-auto">+ Ajouter un lieu</a></div>
      <div class="defile"><table class="tab tab-lieux"><thead><tr><th>Lieu</th><th>Terrassement</th><th>${col[0]}</th><th>${col[1]}</th><th>Rivière</th><th>Feu</th></tr></thead><tbody>${lignes}</tbody></table></div></section>
    <section class="carte-bloc"><div class="bloc-tete"><h2>Fil des alertes</h2><a href="#alertes" class="droite-auto">Tout l’historique</a></div>
      ${fil.length ? `<ul class="fil">${fil.map(a => `<li><span class="heure">${heureAlerte(a.date)}</span><i class="point n${a.niveau}"></i><span>${a.titre ? `<b>${esc(a.titre)}</b> — ` : ''}${esc(a.texte)}</span></li>`).join('')}</ul>` : '<p class="muted">Aucune alerte pour l’instant. Elles apparaîtront ici à chaque actualisation.</p>'}</section>
  </div>
  ${panneauLieu(trouveLieu(SEL_ACC))}
  </div>`;
}
function listeSeismes(L) {
  return `<table class="tab"><thead><tr><th>Date</th><th>Mag.</th><th>Lieu</th><th>Prof.</th></tr></thead><tbody>${L.map(s =>
    `<tr><td>${fmtDH(s.t)}</td><td>${pastille(s.mag >= 6 ? 4 : s.mag >= 5 ? 3 : s.mag >= 4 ? 2 : 1, fmtNb(s.mag))}</td><td>${esc(s.lieu || '')}</td><td>${s.prof != null ? fmtNb(s.prof, 0) + ' km' : '–'}</td></tr>`).join('')}</tbody></table>`;
}
const trouveLieu = id => S.lieux.find(l => l.id === id);
function heureAlerte(d) {
  const x = new Date(d), auj = isoJour(new Date()) === isoJour(x), hier = isoJour(Date.now() - 864e5) === isoJour(x);
  const h = x.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return auj ? h : hier ? 'Hier ' + h : fmtDate(x);
}
function friseHTML(f, h = 90) {
  if (!f || !f.length) return '<p class="muted petit">Actualisez pour voir les 72 prochaines heures.</p>';
  const mx = Math.max(4, ...f.map(x => x.pluie));
  const jours = [...new Set(f.map(x => new Date(x.t).toLocaleDateString('fr-FR', { weekday: 'short' })))];
  return `<div class="frise" style="height:${h}px">${f.map(x => `<div class="frise-col ${x.go ? 'go' : ''}" title="${new Date(x.t).toLocaleString('fr-FR', { weekday: 'short', hour: '2-digit', minute: '2-digit' })} : ${fmtNb(x.pluie)} mm${x.raf != null ? ', rafales ' + x.raf + ' km/h' : ''}${x.tmin != null ? ', ' + fmtNb(x.tmin) + ' °C' : ''}${x.go ? ' — créneau go' : ''}"><i style="height:${Math.max(3, x.pluie / mx * (h - 8))}px" class="${x.pluie >= 5 ? 'n4' : x.pluie >= 2 ? 'n3' : x.pluie >= 0.5 ? 'n2' : 'n0'}"></i>${x.tmin != null && x.tmin <= 0 ? '<b class="gel">❄</b>' : ''}</div>`).join('')}</div>
  <div class="frise-jours">${jours.map(j => `<span>${j}</span>`).join('')}</div>
  <div class="legende petit"><span class="leg go"></span> créneau go (sec, sol ressuyé, pas de gel ni de rafales)</div>`;
}
function panneauLieu(l) {
  if (!l) return '';
  const v = verdictTerrassement(l), m = l.meteo, g = prochainGo(l);
  const rafMax = m && m.frise && m.frise.length ? Math.max(...m.frise.map(x => x.raf || 0)) : null;
  const gel = m && m.frise ? m.frise.some(x => x.tmin != null && x.tmin <= 0) : null;
  const mois = isoJour(new Date()).slice(0, 7);
  const photos = l.chantier ? l.chantier.photos.filter(p => (p.date || '').startsWith(mois)).length : null;
  return `<aside class="panneau" aria-label="Détail du lieu">
    <div class="panneau-tete"><div><small>${l.type === 'chantier' ? 'Chantier sélectionné' : 'Lieu sélectionné'}</small><h2>${esc(l.nom)}</h2></div></div>
    ${l.type === 'chantier' && v ? `<div class="verdict n${v.niv}"><b>${v.libelle}</b><ul>${v.raisons.map(r => `<li>${esc(r)}</li>`).join('')}${g && v.niv >= 3 ? `<li>Prochain créneau go : ${new Date(g).toLocaleString('fr-FR', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}</li>` : ''}</ul></div>` : ''}
    <div><div class="entre petit"><b>Les 72 prochaines heures</b><span class="muted">pluie par tranche de 3 h</span></div>${friseHTML(m && m.frise)}</div>
    <div class="mini-grille"><div><span>Rafales max 72 h</span><b>${rafMax != null ? rafMax + ' km/h' : '–'}</b></div><div><span>Gel prévu</span><b>${gel == null ? '–' : gel ? 'oui' : 'non'}</b></div>
      <div><span>Tombé 72 h</span><b>${m ? fmtNb(m.cumul.p72) + ' mm' : '–'}</b></div><div><span>${photos != null ? 'Photos ce mois' : 'Arrêtés CatNat'}</span><b>${photos != null ? photos : l.fiche ? l.fiche.catnat.length : '–'}</b></div></div>
    <div class="panneau-actions">
      ${l.type === 'chantier' ? `<button class="btn prim large" data-a="partager" data-id="${l.id}">Envoyer le bulletin à l’équipe</button>` : ''}
      <div class="ligne"><button class="btn" data-a="${l.type === 'chantier' ? 'pdfChantier' : 'pdfFiche'}" data-id="${l.id}" ${l.type !== 'chantier' && !l.fiche ? 'disabled' : ''}>Rapport PDF</button><button class="btn" data-a="${l.type === 'chantier' ? 'ouvrirChantier' : 'voirFiche'}" data-id="${l.id}">${l.type === 'chantier' ? 'Ouvrir le chantier' : 'Voir la fiche'}</button></div>
    </div></aside>`;
}
async function toutActualiser(opts = {}) {
  if (OCCUPE || !P.peutInternet()) return; OCCUPE = true; if (!opts.silencieux) rendre();
  const ko = [];
  try { await seismes(Math.max(7, (S.cache.seismes && S.cache.seismes.jours) || 7)); } catch (e) { ko.push('séismes'); }
  if (S.reglages.mfKey) { try { await vigilance(); } catch (e) { ko.push('vigilance Météo-France'); } }
  for (const l of S.lieux) {
    try { await meteo(l); } catch { ko.push('météo ' + l.nom); }
    try { await crues(l); } catch { /* pas de station */ }
    if (!l.fiche || Date.now() - new Date(l.fiche.date) > 30 * 864e5) { try { await ficheRisques(l); } catch { ko.push('Géorisques ' + l.nom); } }
  }
  S.derniereActu = new Date().toISOString();
  OCCUPE = false;
  const nouvelles = typeof detecterAlertes === 'function' ? detecterAlertes() : [];
  sauver(); rendre();
  if (!opts.silencieux) { if (ko.length) toast('Non joints : ' + ko.join(', ') + '. Vérifiez la connexion.', 'warn'); else toast('Données à jour' + (nouvelles.length ? ` · ${nouvelles.length} nouvelle(s) alerte(s)` : '') + '.', 'ok'); }
}

/* ================= 2. CARTE ================= */
const COUCHES = [
  ['PPRN_COMMUNE_RISQINOND_APPROUV', 'Communes avec PPR inondation'],
  ['PPRN_COMMUNE_SUBMAR_APPROUV', 'Communes avec PPR submersion marine'],
  ['ALEARG_REALISE', 'Retrait-gonflement des argiles'],
  ['MVT_LOCALISE', 'Mouvements de terrain recensés'],
  ['CAVITE_LOCALISEE', 'Cavités souterraines'],
  ['risq_zonage_sismique', 'Zonage sismique'],
  ['PPRN_COMMUNE_AVALANCHE_APPROUV', 'Communes avec PPR avalanche']
];
function vue_carte() {
  const detail = MODE === 'app' && navigator.onLine && window.L;
  const pts = [...S.lieux.map(l => ({ lat: l.lat, lon: l.lon, label: l.nom, cls: l.type, action: 'voirFiche', id: l.id, r: 7 })),
    ...((S.cache.seismes && S.cache.seismes.liste) || []).filter(s => s.mag >= 2).slice(0, 200).map(s => ({ lat: s.lat, lon: s.lon, cls: 'seisme', r: 2 + s.mag, titre: `M${s.mag} ${s.lieu} ${fmtDH(s.t)}` }))];
  return `<header class="titre"><h1>Carte des risques</h1></header>
    ${detail ? `<div class="carte-zone"><div id="carte-leaflet"></div><aside class="couches"><h3>Couches Géorisques</h3>${COUCHES.map(([id, t], i) => `<label><input type="checkbox" data-couche="${id}" ${i === 0 ? 'checked' : ''}> ${t}</label>`).join('')}
      <label><input type="checkbox" data-couche="seismes" checked> Séismes récents</label><p class="muted">Cliquez sur la carte pour créer la fiche de risques de ce point.</p>
      ${source('IGN (fond), Géorisques (couches)', null)}</aside></div>`
      : `<div class="info">${MODE === 'claude' ? 'Carte schématique : la carte détaillée (fond IGN et couches Géorisques) est dans l’application.' : 'Carte schématique hors ligne. Avec Internet, l’application affiche la carte détaillée.'}</div>
      <div class="carte-bloc centre">${carteSVG(pts)}<p class="legende"><span class="pt-l maison"></span> maison <span class="pt-l chantier"></span> chantier <span class="pt-l lieu"></span> autre lieu <span class="pt-l seisme"></span> séisme récent</p></div>`}`;
}
function apresCarte() {
  if (!(MODE === 'app' && navigator.onLine && window.L)) return;
  const L = window.L;
  const c0 = S.lieux[0] ? [S.lieux[0].lat, S.lieux[0].lon] : [46.6, 2.4];
  CARTE = L.map('carte-leaflet').setView(c0, S.lieux[0] ? 10 : 6);
  L.tileLayer('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&TILEMATRIXSET=PM&FORMAT=image/png&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',
    { maxZoom: 18, attribution: '© IGN – Géoplateforme' }).addTo(CARTE);
  const couches = {};
  COUCHES.forEach(([id]) => { couches[id] = L.tileLayer.wms('https://www.georisques.gouv.fr/services', { layers: id, format: 'image/png', transparent: true, opacity: 0.6, version: '1.3.0', attribution: 'Géorisques' }); });
  const sg = L.layerGroup(((S.cache.seismes && S.cache.seismes.liste) || []).slice(0, 500).map(s => L.circleMarker([s.lat, s.lon], { radius: 2 + s.mag * 1.5, color: '#7a4fa0', weight: 1, fillOpacity: 0.35 }).bindPopup(`<b>M${s.mag}</b> ${esc(s.lieu)}<br>${fmtDH(s.t)} · ${s.prof ?? '?'} km`)));
  couches.seismes = sg;
  $$('[data-couche]').forEach(cb => { if (cb.checked) couches[cb.dataset.couche].addTo(CARTE); cb.onchange = () => cb.checked ? couches[cb.dataset.couche].addTo(CARTE) : CARTE.removeLayer(couches[cb.dataset.couche]); });
  S.lieux.forEach(l => L.marker([l.lat, l.lon]).addTo(CARTE).bindPopup(`<b>${esc(l.nom)}</b><br><button class="btn mini" data-a="voirFiche" data-id="${l.id}">Voir la fiche</button>`));
  CARTE.on('click', async e => {
    const pop = L.popup().setLatLng(e.latlng).setContent('Recherche de l’adresse…').openOn(CARTE);
    const r = await inverser(e.latlng.lat, e.latlng.lng).catch(() => null);
    APERCU = { id: uid(), nom: r ? r.label : 'Point choisi', adresse: r ? r.label : '', lat: e.latlng.lat, lon: e.latlng.lng, insee: r && r.insee, dep: r && r.dep, type: 'lieu' };
    pop.setContent(`${esc(APERCU.nom)}<br><button class="btn mini" data-a="apercuDepuisCarte">Créer la fiche de risques</button>`);
  });
  setTimeout(() => CARTE && CARTE.invalidateSize(), 50);
}

/* ================= 3. FICHE D'UN LIEU ================= */
function recherche(ctx) {
  if (!P.peutInternet()) return '<p class="muted">La recherche d’adresse se fait dans l’application (Internet nécessaire).</p>';
  return `<form class="recherche" data-form="chercher" data-ctx="${ctx}"><input name="q" placeholder="Adresse, commune ou coordonnées GPS (43.876, 5.398)" required><button class="btn prim">🔎 Chercher</button></form>`;
}
function vue_lieux() {
  let h = `<header class="titre"><h1>Fiche de risques d’un lieu</h1></header>
  <section class="carte-bloc">${recherche('lieux')}<div id="res-lieux"></div></section>`;
  if (APERCU) h += ficheHTML(APERCU, true);
  h += `<section class="carte-bloc"><h2>Mes lieux enregistrés</h2>${S.lieux.length ? `<table class="tab"><thead><tr><th>Nom</th><th>Type</th><th>Commune</th><th>Fiche</th><th></th></tr></thead><tbody>${S.lieux.map((l, i) => `<tr>
    <td><input class="inline" data-bind="lieux.${i}.nom" value="${esc(l.nom)}"></td>
    <td><select data-bind="lieux.${i}.type" data-apres="typeLieu" data-id="${l.id}"><option value="maison" ${l.type === 'maison' ? 'selected' : ''}>🏠 Maison</option><option value="chantier" ${l.type === 'chantier' ? 'selected' : ''}>🚧 Chantier</option><option value="lieu" ${l.type === 'lieu' ? 'selected' : ''}>📍 Autre</option></select></td>
    <td>${esc((l.fiche && l.fiche.commune) || '')}</td><td>${l.fiche ? fmtDate(l.fiche.date) : '–'}</td>
    <td class="droite"><button class="btn mini" data-a="voirFiche" data-id="${l.id}">Ouvrir</button><button class="btn mini danger" data-a="supprimerLieu" data-id="${l.id}">Supprimer</button></td></tr>`).join('')}</tbody></table>
    <div class="actions"><button class="btn" data-a="csvLieux">⬇️ Export CSV</button></div>` : '<p class="muted">Aucun lieu pour l’instant.</p>'}</section>`;
  return h;
}
function ficheHTML(l, apercu) {
  const f = l.fiche;
  const enregistre = S.lieux.find(x => x.id === l.id);
  let h = `<section class="carte-bloc fiche"><header class="titre2"><h2>📍 ${esc(l.nom)}</h2><div class="actions">
    ${!enregistre ? `<button class="btn prim" data-a="enregistrerLieu" data-type="maison">🏠 Enregistrer comme maison</button><button class="btn prim" data-a="enregistrerLieu" data-type="chantier">🚧 Comme chantier</button><button class="btn" data-a="enregistrerLieu" data-type="lieu">📍 Autre lieu</button>` : ''}
    ${P.peutInternet() ? `<button class="btn" data-a="rafraichirFiche" data-id="${l.id}">🔄</button>` : ''}
    ${f ? `<button class="btn" data-a="pdfFiche" data-id="${l.id}">📄 PDF</button><button class="btn" data-a="csvCatnat" data-id="${l.id}">⬇️ CatNat CSV</button>` : ''}
    <a class="btn" href="https://www.georisques.gouv.fr/mes-risques/connaitre-les-risques-pres-de-chez-moi" target="_blank" rel="noopener" data-a="lienExt">Géorisques ↗</a></div></header>
    <p class="muted">${esc(l.adresse || '')} · GPS ${fmtNb(l.lat, 5)}, ${fmtNb(l.lon, 5)}</p>`;
  if (!f) return h + `<p>${P.peutInternet() ? '⏳ Chargement des données Géorisques…' : 'Pas de fiche enregistrée pour ce lieu.'}</p></section>`;
  const parType = {}; f.catnat.forEach(c => parType[c.risque] = (parType[c.risque] || 0) + 1);
  h += `<div class="fiche-grille">
    <div><h3>Risques recensés pour la commune ${esc(f.commune || '')}</h3><div class="chips">${f.risques.length ? f.risques.map(r => `<span class="chip">${iconeRisque(r)} ${esc(r)}</span>`).join('') : '<span class="muted">Aucun risque listé</span>'}</div></div>
    <div class="mini-cartes">
      <div class="mc"><b>🫨 Zone sismique</b><span class="gros">${f.seisme ? esc(f.seisme.code) : '–'}</span><small>${f.seisme ? esc(f.seisme.zone) : 'non disponible'}</small></div>
      <div class="mc"><b>🧱 Argiles</b><span class="gros n${f.argile ? Math.min(4, +f.argile.code + 1) : 0}">${f.argile ? esc(f.argile.code) : '–'}</span><small>${f.argile ? esc(f.argile.exposition) : 'non disponible'}</small></div>
      <div class="mc"><b>📜 Arrêtés CatNat</b><span class="gros">${f.catnat.length}</span><small>${Object.entries(parType).map(([k, v]) => `${v} × ${esc(k)}`).join('<br>') || 'aucun'}</small></div>
    </div></div>
    ${f.ppr.length ? `<h3>Plans de prévention (PPR)</h3><ul class="liste">${f.ppr.map(p => `<li>${esc(p.nom)} ${p.etat ? `<small class="muted">— ${esc(p.etat)}</small>` : ''}</li>`).join('')}</ul>` : ''}
    ${f.catnat.length ? `<details><summary>Voir les ${f.catnat.length} arrêtés de catastrophe naturelle</summary><table class="tab"><thead><tr><th>Risque</th><th>Début</th><th>Fin</th><th>Journal officiel</th></tr></thead><tbody>${f.catnat.map(c => `<tr><td>${iconeRisque(c.risque)} ${esc(c.risque)}</td><td>${esc(c.debut)}</td><td>${esc(c.fin)}</td><td>${esc(c.jo)}</td></tr>`).join('')}</tbody></table></details>` : ''}
    ${source('Géorisques (ministère de la Transition écologique / BRGM)', f.date)}
    <p class="muted petit">Les données officielles sont données par commune ou par zone : elles ne remplacent pas une étude de sol ou l’état des risques réglementaire.</p></section>`;
  return h;
}

/* ================= 4. PLUIES ET CRUES ================= */
function vue_pluie() {
  let h = `<header class="titre"><h1>Fortes pluies et crues</h1>${lieuOpt()}</header>`;
  const l = lieuSel();
  if (!l) return h + vide('Ajoutez d’abord un lieu (maison ou chantier).', `<button class="btn prim" data-a="aller" data-v="lieux">Ajouter un lieu</button>`);
  const m = l.meteo;
  h += `<div class="actions">${P.peutInternet() ? `<button class="btn prim" data-a="actuMeteo" data-id="${l.id}">🔄 Actualiser ce lieu</button>` : ''}
    <a class="btn" href="https://www.vigicrues.gouv.fr" target="_blank" rel="noopener" data-a="lienExt">Vigicrues ↗</a><a class="btn" href="https://vigilance.meteofrance.fr" target="_blank" rel="noopener" data-a="lienExt">Vigilance Météo-France ↗</a></div>`;
  if (!m) return h + vide('Pas encore de données pour ce lieu.');
  const c = m.cumul;
  const tuile = (t, v, n) => `<div class="tuile n${n}"><span>${t}</span><b>${fmtNb(v)} mm</b></div>`;
  const nv = (x, a, b, cc) => x >= cc ? 4 : x >= b ? 3 : x >= a ? 2 : 1;
  h += `<section class="carte-bloc"><h2>Cumuls</h2><div class="tuiles">
    ${tuile('Tombé 24 h', c.p24, nv(c.p24, 10, 30, 60))}${tuile('Tombé 48 h', c.p48, nv(c.p48, 15, 40, 80))}${tuile('Tombé 72 h', c.p72, nv(c.p72, 20, 50, 100))}${tuile('Tombé 7 jours', c.p7j, nv(c.p7j, 30, 80, 150))}${tuile('Tombé 30 jours', c.p30j, 1)}
    ${tuile('Prévu 24 h', c.n24, nv(c.n24, 10, 30, 60))}${tuile('Prévu 48 h', c.n48, nv(c.n48, 15, 40, 80))}</div>
    <h3>Pluie par jour (14 derniers jours et 7 à venir)</h3>`;
  const auj = isoJour(new Date());
  const jours = m.daily.filter(d => d.jour >= isoJour(Date.now() - 14 * 864e5));
  h += barres(jours.map(d => ({ v: d.pluie || 0, l: jourCourt(d.jour), cls: d.jour >= auj ? 'futur' : 'passe', titre: `${d.jour} : ${fmtNb(d.pluie)} mm` })), { coupe: jours.findIndex(d => d.jour === auj) });
  h += source('Open-Meteo (modèles Météo-France et européens)', m.date, 'prevision') + '</section>';
  const v = verdictTerrassement(l);
  h += `<section class="carte-bloc"><h2>🚜 Météo de terrassement</h2><div class="verdict n${v.niv}"><b>${v.libelle}</b><ul>${v.raisons.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
    <p class="muted petit">Seuils ${l.type === 'chantier' ? 'de ce chantier (modifiables dans Mes chantiers)' : 'par défaut (Réglages)'} — c’est une aide à la décision, pas une règle.</p></section>`;
  const vig = S.cache.vigilance && S.cache.vigilance.deps[depDe(l)];
  if (vig) h += `<section class="carte-bloc"><h2>🚨 Vigilance Météo-France (département ${esc(depDe(l))})</h2><p>${pastille(vig.max, ['', 'Verte', 'Jaune', 'Orange', 'Rouge'][vig.max])} ${vig.phen.map(p => pastille(p.c, p.nom)).join(' ')}</p>${source('Météo-France', S.cache.vigilance.date)}</section>`;
  const cr = l.crues;
  h += `<section class="carte-bloc"><h2>🌊 Rivières proches</h2>${cr && cr.stations.length ? `<table class="tab"><thead><tr><th>Station</th><th>Distance</th><th>Hauteur</th><th>6 h</th><th>24 h</th><th>Évolution</th></tr></thead><tbody>${cr.stations.map(s => `<tr>
      <td><b>${esc(s.riviere || '')}</b><br><small>${esc(s.nom)}</small></td><td>${fmtNb(s.dist)} km</td><td>${s.h != null ? fmtNb(s.h, 2) + ' m' : '–'}<br><small class="muted">${s.t ? fmtDH(s.t) : ''}</small></td>
      <td>${s.v6 != null ? (s.v6 > 0 ? '+' : '') + fmtNb(s.v6 * 100, 0) + ' cm' : '–'}</td><td>${s.v24 != null ? (s.v24 > 0 ? '+' : '') + fmtNb(s.v24 * 100, 0) + ' cm' : '–'}</td><td>${courbe(s.serie)}</td></tr>`).join('')}</tbody></table>
      ${source("Hub'Eau hydrométrie (réseau Vigicrues)", cr.date)}` : '<p class="muted">Aucune station de mesure en service à moins de 25 km, ou pas encore actualisé.</p>'}</section>`;
  return h;
}

/* ================= 5. ÉROSION ================= */
let EROS = { region: 'provence', r: 1800, sol: 'limon', pente: 30, longueur: 15, couv: 'nu', prat: 'aucune', surface: 500, vitesse: 1.5, hauteur: 2, talus: 1.5 };
function vue_erosion() {
  const e = EROS, K = D.sols.find(x => x.id === e.sol).k, C = D.couvertures.find(x => x.id === e.couv).c, Pp = D.pratiques.find(x => x.id === e.prat).p;
  const res = calculErosion({ r: e.r, k: K, pente: e.pente, longueur: e.longueur, c: C, p: Pp, surface: e.surface });
  const opt = (liste, val, key, champ) => liste.map(x => `<option value="${x.id}" ${x.id === val ? 'selected' : ''}>${esc(x.t)}${champ ? ` (${x[champ]})` : ''}</option>`).join('');
  const scenarios = ['nu', 'seme', 'paillage', 'geotextile', 'herbe_jeune', 'prairie'].map(id => {
    const cc = D.couvertures.find(x => x.id === id); const r = calculErosion({ r: e.r, k: K, pente: e.pente, longueur: e.longueur, c: cc.c, p: Pp, surface: e.surface });
    return { t: cc.t, a: r.a, tonnes: r.tonnes, n: r.classe.n };
  });
  const angle = Math.atan(1 / e.talus) * 180 / Math.PI;
  const tech = D.techniquesBerge.map(t => ({ ...t, ok: t.v >= e.vitesse }));
  const chantiers = S.lieux.filter(l => l.type === 'chantier');
  return `<header class="titre"><h1>Érosion des terrains et des berges</h1></header>
  <section class="carte-bloc"><h2>⛰️ Perte de terre d’un talus ou d’une parcelle</h2>
  <form class="formu" data-form="erosion">
    <label>Climat (agressivité des pluies)<select name="region">${D.regionsR.map(x => `<option value="${x.id}" ${x.id === e.region ? 'selected' : ''}>${esc(x.t)} — R ${x.r}</option>`).join('')}<option value="perso" ${e.region === 'perso' ? 'selected' : ''}>Valeur personnalisée</option></select></label>
    <label>Facteur R<input name="r" type="number" min="50" max="8000" value="${e.r}"></label>
    <label>Type de sol<select name="sol">${opt(D.sols, e.sol, 'k', 'k')}</select></label>
    <label>Pente (%)<input name="pente" type="number" min="0" max="200" step="1" value="${e.pente}"></label>
    <label>Longueur de la pente (m)<input name="longueur" type="number" min="1" max="500" value="${e.longueur}"></label>
    <label>Couverture du sol<select name="couv">${opt(D.couvertures, e.couv)}</select></label>
    <label>Protection<select name="prat">${opt(D.pratiques, e.prat)}</select></label>
    <label>Surface (m²)<input name="surface" type="number" min="1" value="${e.surface}"></label>
  </form>
  <div class="resultat n${res.classe.n}"><div><span>Perte de sol estimée</span><b>${fmtNb(res.a, 1)} t/ha/an</b></div><div><span>Sur votre surface</span><b>${fmtNb(res.tonnes, 2)} t/an</b><small>≈ ${fmtNb(res.tonnes / 1.4, 2)} m³ de terre</small></div><div><span>Érosion</span><b>${res.classe.t}</b><small>facteur de pente LS = ${fmtNb(res.ls, 2)}</small></div></div>
  ${source('Calcul simplifié USLE/RUSLE (Wischmeier et Smith), valeurs moyennes indicatives', null, 'estimation')}
  <h3>Et si on couvrait le sol ?</h3>
  <table class="tab"><thead><tr><th>Couverture</th><th>t/ha/an</th><th>Sur la surface</th></tr></thead><tbody>${scenarios.map(s => `<tr><td>${esc(s.t)}</td><td>${pastille(s.n, fmtNb(s.a, 1))}</td><td>${fmtNb(s.tonnes, 2)} t/an</td></tr>`).join('')}</tbody></table>
  <div class="conseils"><h3>Conseils</h3><ul>
    ${e.pente > 67 ? '<li>⚠️ Pente supérieure à 3/2 (env. 34°) : reprofiler ou prévoir un ouvrage (caissons, gabions) avant de végétaliser.</li>' : ''}
    ${e.couv === 'nu' ? '<li>Ne pas laisser le terrassement à nu : géotextile coco ou jute + semis dès la fin du réglage, surtout avant l’automne (épisodes méditerranéens).</li>' : ''}
    ${e.longueur > 20 ? '<li>Couper la longueur de pente : fascines ou boudins en travers tous les 5 à 10 m, risbermes.</li>' : ''}
    ${['limon', 'limon_fin'].includes(e.sol) ? '<li>Sol limoneux battant : il forme une croûte qui fait ruisseler, paillage conseillé.</li>' : ''}
    <li>Gérer l’eau en haut du talus : fossé ou merlon de crête pour que l’eau du dessus ne dévale pas la pente.</li>
    <li>Plantations : mélange graminées + légumineuses pour la couverture rapide, arbustes à racines profondes pour l’ancrage.</li></ul></div>
  ${chantiers.length ? `<div class="actions"><select id="eros-ch">${chantiers.map(c => `<option value="${c.id}">${esc(c.nom)}</option>`).join('')}</select><button class="btn" data-a="erosionVersChantier">💾 Enregistrer ce calcul dans le chantier</button></div>` : ''}
  </section>
  <section class="carte-bloc"><h2>🌿 Protection de berge</h2>
  <form class="formu" data-form="berge">
    <label>Vitesse du courant en crue (m/s)<input name="vitesse" type="number" step="0.1" min="0" max="8" value="${e.vitesse}"></label>
    <label>Hauteur de berge (m)<input name="hauteur" type="number" step="0.1" min="0" max="15" value="${e.hauteur}"></label>
    <label>Pente du talus (base/hauteur, ex. 1,5 pour 3/2)<input name="talus" type="number" step="0.1" min="0.3" max="6" value="${e.talus}"></label>
  </form>
  <p>Angle du talus : <b>${fmtNb(angle, 0)}°</b> ${angle > 45 ? pastille(4, 'trop raide : reprofiler ou ouvrage de soutènement') : angle > 34 ? pastille(3, 'raide : technique armée conseillée') : pastille(1, 'végétalisable')}</p>
  <table class="tab"><thead><tr><th>Technique</th><th>Tenue indicative</th><th>Description</th></tr></thead><tbody>${tech.map(t => `<tr class="${t.ok ? '' : 'barre'}"><td>${t.ok ? '✅' : '❌'} <b>${esc(t.t)}</b></td><td>jusqu’à ~${fmtNb(t.v)} m/s</td><td>${esc(t.desc)}</td></tr>`).join('')}</tbody></table>
  ${e.hauteur > 3 ? '<p>⚠️ Berge de plus de 3 m : combiner pied de berge armé (fascines, caissons ou enrochement) et végétalisation du haut de talus.</p>' : ''}
  ${source('Ordres de grandeur issus du génie végétal — à valider par une étude hydraulique', null, 'estimation')}
  <p class="muted petit">Pour dimensionner les ouvrages bois (caissons, tressages), utilisez Berge &amp; Bois.</p></section>
  <section class="carte-bloc"><h2>🔍 Signes d’érosion à surveiller</h2><ul class="liste">
    <li>Rigoles et ravines qui se creusent après chaque pluie</li><li>Pied de berge creusé (sous-cavage), racines à nu</li><li>Arbres qui penchent vers l’eau ou vers l’aval</li>
    <li>Fissures en arc de cercle en haut du talus (début de glissement)</li><li>Bourrelet de terre en bas de pente</li><li>Eau boueuse qui sort du chantier</li></ul>
    <p>Prenez des photos datées dans <b>Mes chantiers</b> pour comparer avant/après, et demandez une analyse à l’assistant IA.</p></section>`;
}

/* ================= 6. FEUX DE FORÊT ================= */
function vue_feu() {
  let h = `<header class="titre"><h1>Feux de forêt</h1><div class="actions"><a class="btn prim" href="https://meteofrance.com/meteo-des-forets" target="_blank" rel="noopener" data-a="lienExt">Météo des forêts officielle ↗</a></div></header>`;
  h += `<div class="info">L’indice ci-dessous est un <b>calcul maison</b> (chaleur, air sec, vent, jours sans pluie). La référence officielle reste la Météo des forêts de Météo-France et les arrêtés de votre préfecture. Pour les feux en cours, utilisez l’appli « Feux de Forêt » ou les comptes des pompiers (SDIS).</div>`;
  const L = S.lieux.filter(l => l.meteo);
  h += `<section class="carte-bloc"><h2>Danger estimé pour mes lieux</h2>${L.length ? `<table class="tab"><thead><tr><th>Lieu</th>${L[0].meteo.feu.map(f => `<th>${jourCourt(f.jour)}</th>`).join('')}<th>Jours sans pluie</th></tr></thead><tbody>${L.map(l => `<tr><td>${esc(l.nom)}</td>${l.meteo.feu.map(f => {
      const d = l.meteo.daily.find(x => x.jour === f.jour) || {};
      return `<td>${pastille(f.niveau, NIV[f.niveau])}<br><small class="muted">${fmtNb(d.tmax, 0)} °C · ${fmtNb(d.hr, 0)} % · ${fmtNb(d.rafales, 0)} km/h</small></td>`; }).join('')}<td>${l.meteo.joursSec}</td></tr>`).join('')}</tbody></table>
      ${source('Calcul maison à partir des prévisions Open-Meteo', L[0].meteo.date, 'estimation')}` : vide('Ajoutez un lieu et actualisez pour voir le danger estimé.')}</section>`;
  h += `<section class="carte-bloc deux"><div><h2>🌲 Obligations de débroussaillement</h2><ul class="liste">
    <li>Dans les communes exposées (bois, landes, garrigues et à moins de 200 m), le propriétaire doit débroussailler <b>50 m autour des constructions</b> (le maire peut porter à 100 m).</li>
    <li>Et <b>10 m de part et d’autre</b> des voies privées d’accès.</li>
    <li>Le détail (distances entre arbres, élagage, évacuation des déchets) est fixé par l’arrêté préfectoral de votre département.</li>
    <li>Vérifiez si votre parcelle est concernée sur Géoportail (couche « obligations légales de débroussaillement »).</li></ul>
    <a class="btn" href="https://www.geoportail.gouv.fr" target="_blank" rel="noopener" data-a="lienExt">Géoportail ↗</a></div>
    <div><h2>🚧 Sur les chantiers</h2><ul class="liste">
    <li>Pas de travaux par point chaud (meulage, soudure, disqueuse) près de la végétation en période de danger élevé : arrêtés préfectoraux à respecter.</li>
    <li>Extincteur et réserve d’eau sur place, engins avec pare-étincelles, pas de stationnement sur herbe sèche (pots d’échappement).</li>
    <li>Brûlage des déchets verts interdit (règle générale, dérogations rares et encadrées).</li></ul></div></section>`;
  const r = D.risques.find(x => x.id === 'feu');
  h += `<section class="carte-bloc"><h2>Bons réflexes</h2><ul class="liste">${r.reflexes.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
  return h;
}

/* ================= 7. SÉISMES ET VOLCANS ================= */
let FS = { zone: 'france', mag: null, jours: 7 };
function vue_seismes() {
  const ong = ONGLET.seismes || 'seismes';
  let h = `<header class="titre"><h1>Séismes et volcans</h1><nav class="onglets"><button data-a="onglet" data-o="seismes" data-v="seismes" class="${ong === 'seismes' ? 'actif' : ''}">🫨 Séismes</button><button data-a="onglet" data-o="seismes" data-v="volcans" class="${ong === 'volcans' ? 'actif' : ''}">🌋 Volcans</button></nav></header>`;
  if (ong === 'volcans') return h + vueVolcans();
  const c = S.cache.seismes, mag = FS.mag ?? S.reglages.magMin;
  h += `<div class="actions filtres"><select data-a="filtreSeisme" data-k="zone"><option value="france" ${FS.zone === 'france' ? 'selected' : ''}>France et voisins</option><option value="europe" ${FS.zone === 'europe' ? 'selected' : ''}>Europe et Méditerranée</option><option value="monde" ${FS.zone === 'monde' ? 'selected' : ''}>Monde</option><option value="lieux" ${FS.zone === 'lieux' ? 'selected' : ''}>Autour de mes lieux (${S.reglages.rayon} km)</option></select>
    <select data-a="filtreSeisme" data-k="mag">${[1.5, 2, 2.5, 3, 4, 5, 6].map(m => `<option value="${m}" ${m == mag ? 'selected' : ''}>M ≥ ${fmtNb(m)}</option>`).join('')}</select>
    <select data-a="filtreSeisme" data-k="jours">${[1, 7, 30].map(j => `<option value="${j}" ${j == FS.jours ? 'selected' : ''}>${j === 1 ? '24 heures' : j + ' jours'}</option>`).join('')}</select>
    ${P.peutInternet() ? `<button class="btn prim" data-a="actuSeismes">🔄 Actualiser</button>` : ''}${c ? `<button class="btn" data-a="csvSeismes">⬇️ CSV</button>` : ''}</div>`;
  if (!c) return h + vide('Pas encore de liste. ' + (P.peutInternet() ? 'Cliquez « Actualiser ».' : 'Importez une sauvegarde de l’application.'));
  const lim = Date.now() - FS.jours * 864e5;
  const box = { france: [41, 51.5, -5.5, 10], europe: [27, 72, -25, 45] }[FS.zone];
  const L = c.liste.filter(s => s.t >= lim && s.mag >= mag && (box ? (s.lat >= box[0] && s.lat <= box[1] && s.lon >= box[2] && s.lon <= box[3]) : FS.zone === 'lieux' ? S.lieux.some(l => distKm(l.lat, l.lon, s.lat, s.lon) <= S.reglages.rayon) : true));
  if (c.jours < FS.jours) h += `<div class="info">La liste en mémoire couvre ${c.jours} jour(s) : actualisez pour avoir ${FS.jours} jours.</div>`;
  h += `<div class="deux large-gauche"><section class="carte-bloc"><h2>${L.length} séisme(s)</h2>${L.length ? listeSeismes(L.slice(0, 300)) : '<p class="muted">Aucun séisme avec ces filtres.</p>'}${source(c.source, c.date)}</section>
    <section class="carte-bloc centre">${FS.zone === 'france' || FS.zone === 'lieux' ? carteSVG([...S.lieux.map(l => ({ lat: l.lat, lon: l.lon, cls: l.type, label: l.nom, r: 6 })), ...L.map(s => ({ lat: s.lat, lon: s.lon, cls: 'seisme', r: 2 + s.mag * 1.5, titre: `M${s.mag} ${s.lieu}` }))], { w: 360, h: 380 }) : ''}
    <h3>Repères</h3><ul class="liste petit"><li>M 2 à 3 : rarement ressenti</li><li>M 3 à 4 : ressenti, sans dégâts</li><li>M 4 à 5 : objets qui tombent, dégâts légers possibles</li><li>M 5 à 6 : dégâts aux bâtiments fragiles</li><li>M 6 et plus : destructeur près de l’épicentre</li></ul>
    <p class="petit">Vous avez ressenti un séisme ? Témoignez sur <a href="https://www.franceseisme.fr" target="_blank" rel="noopener" data-a="lienExt">franceseisme.fr</a> (BCSF-RéNaSS).</p></section></div>`;
  return h;
}
function vueVolcans() {
  const v = S.cache.volcans;
  return `<div class="deux"><section class="carte-bloc"><h2>Volcans à connaître</h2><table class="tab"><tbody>${D.volcans.map(x => `<tr><td><b>${esc(x.nom)}</b><br><small class="muted">${esc(x.pays)}</small></td><td>${esc(x.type)}</td><td>${esc(x.note)}</td></tr>`).join('')}</tbody></table></section>
  <section class="carte-bloc"><h2>Activité de la semaine</h2><div class="actions">${P.peutInternet() ? '<button class="btn prim" data-a="actuVolcans">🔄 Actualiser</button>' : ''}${v && v.items.length ? '<button class="btn" data-a="traduireVolcans">🤖 Résumer en français</button>' : ''}</div>
  <div id="volc-fr"></div>
  ${v ? `<p class="muted petit">Bulletin hebdomadaire du Smithsonian (en anglais).</p>${v.items.slice(0, 25).map(i => `<details><summary><b>${esc(i.titre)}</b></summary><p class="petit">${esc(i.texte)}</p></details>`).join('')}${source(v.source, v.date)}` : '<p class="muted">Pas encore chargé.</p>'}
  <h3>Observatoires français</h3><ul class="liste petit"><li>Piton de la Fournaise : OVPF (IPGP)</li><li>Montagne Pelée : OVSM (IPGP)</li><li>Soufrière de Guadeloupe : OVSG (IPGP)</li></ul>
  <a class="btn" href="https://www.ipgp.fr/observation/observatoires-volcanologiques-et-sismologiques/" target="_blank" rel="noopener" data-a="lienExt">IPGP ↗</a></section></div>`;
}

/* ================= 8. MES CHANTIERS ================= */
function vue_chantiers() {
  const ch = S.lieux.filter(l => l.type === 'chantier');
  const cur = CHANTIER && ch.find(c => c.id === CHANTIER);
  if (cur) return chantierDetail(cur);
  return `<header class="titre"><h1>Mes chantiers</h1></header>
  <section class="carte-bloc"><h2>➕ Nouveau chantier</h2>${recherche('chantier')}<div id="res-chantier"></div>
  ${S.lieux.filter(l => l.type !== 'chantier').length ? `<p class="muted petit">Ou transformez un lieu existant en chantier dans « Fiche d’un lieu ».</p>` : ''}</section>
  ${ch.length ? `<div class="grille-lieux">${ch.map(c => { const v = verdictTerrassement(c); return `<article class="lieu-carte bord-n${v ? v.niv : 0}"><header><h3>🚧 ${esc(c.nom)}</h3><span class="muted">${esc(c.chantier.typeTravaux || '')}</span></header>
      <p>${v ? pastille(v.niv, v.libelle) : '<span class="muted">pas de météo</span>'} ${c.chantier.debut ? `<small class="muted">du ${fmtDate(c.chantier.debut)}${c.chantier.fin ? ' au ' + fmtDate(c.chantier.fin) : ''}</small>` : ''}</p>
      <p class="muted petit">${c.chantier.photos.length} photo(s) · ${c.chantier.journal.length} jour(s) au journal</p>
      <footer><span></span><button class="btn prim mini" data-a="ouvrirChantier" data-id="${c.id}">Ouvrir</button></footer></article>`; }).join('')}</div>` : vide('Aucun chantier pour l’instant.')}`;
}
function chantierDetail(c) {
  const i = S.lieux.indexOf(c), C = c.chantier, v = verdictTerrassement(c);
  const ph = [...C.photos].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  return `<header class="titre"><h1>🚧 ${esc(c.nom)}</h1><div class="actions"><button class="btn" data-a="fermerChantier">← Tous les chantiers</button>${P.peutInternet() ? `<button class="btn" data-a="actuMeteo" data-id="${c.id}">🔄 Actualiser</button>` : ''}<button class="btn prim" data-a="pdfChantier" data-id="${c.id}">📄 Rapport PDF</button></div></header>
  <div class="deux"><section class="carte-bloc"><h2>Informations</h2><div class="formu">
    <label>Nom<input data-bind="lieux.${i}.nom" value="${esc(c.nom)}"></label>
    <label>Type de travaux<input data-bind="lieux.${i}.chantier.typeTravaux" list="types-travaux" value="${esc(C.typeTravaux || '')}"></label>
    <label>Début<input type="date" data-bind="lieux.${i}.chantier.debut" value="${esc(C.debut || '')}"></label>
    <label>Fin prévue<input type="date" data-bind="lieux.${i}.chantier.fin" value="${esc(C.fin || '')}"></label>
    <label class="large">Notes<textarea data-bind="lieux.${i}.chantier.notes" rows="3">${esc(C.notes || '')}</textarea></label></div>
    <datalist id="types-travaux"><option>Phyto-épuration</option><option>Bassin</option><option>Berge / génie végétal</option><option>Terrassement</option><option>Aménagement extérieur</option><option>Structure bois</option><option>Réseaux / VRD</option></datalist>
    <p class="muted petit">${esc(c.adresse || '')} · GPS ${fmtNb(c.lat, 5)}, ${fmtNb(c.lon, 5)}</p></section>
  <section class="carte-bloc"><h2>🚜 Terrassement aujourd’hui</h2>${v ? `<div class="verdict n${v.niv}"><b>${v.libelle}</b><ul>${v.raisons.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>` : '<p class="muted">Actualisez pour obtenir la météo.</p>'}
    <h3>Seuils de ce chantier (mm)</h3><div class="formu quatre">
      <label>Orange 72 h<input type="number" data-bind="lieux.${i}.chantier.seuils.o72" data-num value="${C.seuils.o72}"></label><label>Rouge 72 h<input type="number" data-bind="lieux.${i}.chantier.seuils.r72" data-num value="${C.seuils.r72}"></label>
      <label>Orange prévu 24 h<input type="number" data-bind="lieux.${i}.chantier.seuils.o24" data-num value="${C.seuils.o24}"></label><label>Rouge prévu 24 h<input type="number" data-bind="lieux.${i}.chantier.seuils.r24" data-num value="${C.seuils.r24}"></label></div>
    ${c.fiche ? `<h3>Risques de la commune</h3><div class="chips">${c.fiche.risques.map(r => `<span class="chip">${iconeRisque(r)} ${esc(r)}</span>`).join('')}</div>` : ''}</section></div>
  <section class="carte-bloc"><h2>🌧️ Journal de pluie</h2><form class="ligne" data-form="journal" data-id="${c.id}"><input type="date" name="date" value="${isoJour(new Date())}" required><input type="number" step="0.1" name="pluie" placeholder="mm (pluviomètre)" required><input name="note" placeholder="Note (arrêt chantier, ravinement…)"><button class="btn prim">Ajouter</button></form>
    ${C.journal.length ? `<table class="tab"><thead><tr><th>Date</th><th>Pluie</th><th>Source</th><th>Note</th><th></th></tr></thead><tbody>${C.journal.slice(0, 60).map((j, k) => `<tr><td>${fmtDate(j.date)}</td><td>${fmtNb(j.pluie)} mm</td><td>${j.source === 'auto' ? '<small class="muted">Open-Meteo (estim.)</small>' : 'Relevé'}</td><td>${esc(j.note || '')}</td><td class="droite"><button class="btn mini danger" data-a="supJournal" data-id="${c.id}" data-k="${k}">✕</button></td></tr>`).join('')}</tbody></table>
    <div class="actions"><button class="btn" data-a="csvJournal" data-id="${c.id}">⬇️ CSV</button></div>` : '<p class="muted">Le journal se remplit tout seul à chaque actualisation, et vous pouvez saisir vos relevés.</p>'}</section>
  <section class="carte-bloc"><h2>📷 Photos avant / après</h2><div class="actions"><label class="btn prim">➕ Ajouter des photos<input type="file" accept="image/*" multiple hidden data-a="ajoutPhotos" data-id="${c.id}"></label></div>
    ${ph.length ? `<div class="photos">${ph.map(p => `<figure><img src="${p.data}" alt=""><figcaption><select data-a="photoQuand" data-id="${c.id}" data-p="${p.id}"><option value="avant" ${p.quand === 'avant' ? 'selected' : ''}>Avant</option><option value="pendant" ${p.quand === 'pendant' ? 'selected' : ''}>Pendant</option><option value="apres" ${p.quand === 'apres' ? 'selected' : ''}>Après</option></select>
      <input type="date" value="${esc(p.date || '')}" data-a="photoDate" data-id="${c.id}" data-p="${p.id}"><input placeholder="Légende" value="${esc(p.legende || '')}" data-a="photoLegende" data-id="${c.id}" data-p="${p.id}">
      ${p.analyse ? `<div class="analyse"><b>🤖 Estimation IA :</b> ${esc(p.analyse)}</div>` : ''}
      <span><button class="btn mini" data-a="analyserPhoto" data-id="${c.id}" data-p="${p.id}">🤖 Analyser l’érosion</button><button class="btn mini danger" data-a="supPhoto" data-id="${c.id}" data-p="${p.id}">✕</button></span></figcaption></figure>`).join('')}</div>` : '<p class="muted">Aucune photo. Prenez le même point de vue avant et après pour bien comparer.</p>'}</section>
  ${C.erosion && C.erosion.length ? `<section class="carte-bloc"><h2>⛰️ Calculs d’érosion enregistrés</h2><table class="tab"><thead><tr><th>Date</th><th>Pente</th><th>Couverture</th><th>Perte</th></tr></thead><tbody>${C.erosion.map(e => `<tr><td>${fmtDate(e.date)}</td><td>${e.pente} % sur ${e.longueur} m</td><td>${esc(e.couverture)}</td><td>${fmtNb(e.a, 1)} t/ha/an (${fmtNb(e.tonnes, 2)} t/an)</td></tr>`).join('')}</tbody></table></section>` : ''}`;
}

/* ================= 9. FAMILLE ET MAISON ================= */
function vue_famille() {
  const pl = S.famille.plan, kit = S.famille.kit, nk = D.kit.filter(k => kit[k.id]).length;
  const champ = (k, t, ph = '') => `<label>${t}<input data-bind="famille.plan.${k}" value="${esc(pl[k] || '')}" placeholder="${esc(ph)}"></label>`;
  return `<header class="titre"><h1>Famille et maison</h1><div class="actions"><button class="btn" data-a="pdfFamille">📄 Imprimer le plan (PDF)</button><button class="btn prim" data-a="modeSimple">🧒 Mode enfants</button></div></header>
  <section class="carte-bloc"><h2>👨‍👩‍👦‍👦 Profils</h2><div class="profils">${S.profils.map((p, i) => `<div class="profil ${p.id === S.profilActif ? 'actif' : ''}">
    <input class="avatar" data-bind="profils.${i}.avatar" value="${esc(p.avatar)}" maxlength="4"><input data-bind="profils.${i}.nom" value="${esc(p.nom)}">
    <label class="petit"><input type="checkbox" data-bind="profils.${i}.enfant" data-bool ${p.enfant ? 'checked' : ''}> enfant</label>
    <select class="petit" data-bind="profils.${i}.niveau" title="Niveau du quiz">${Object.entries(window.VIGIE_NIVEAUX).map(([k, v]) => `<option value="${k}" ${(p.niveau || (p.enfant ? 'm' : 'a')) === k ? 'selected' : ''}>${v[0]} ${v[1]}</option>`).join('')}</select>
    <small>🏅 ${Object.keys(((S.quiz.badges || {})[p.id]) || {}).length} badge(s)</small>
    <span><button class="btn mini" data-a="profilActif" data-id="${p.id}">Choisir</button><button class="btn mini danger" data-a="supProfil" data-id="${p.id}">✕</button></span></div>`).join('')}
    <button class="btn" data-a="ajoutProfil">➕ Ajouter</button></div></section>
  <section class="carte-bloc"><h2>📋 Plan familial de mise en sûreté</h2><div class="formu">
    ${champ('refuge', 'Pièce refuge dans la maison', 'Ex. chambre de l’étage, côté opposé à la rivière')}
    ${champ('rassemblementProche', 'Point de rassemblement proche', 'Ex. devant chez les voisins')}
    ${champ('rassemblementLoin', 'Point de rassemblement éloigné', 'Ex. chez les grands-parents')}
    ${champ('contactExterieur', 'Contact hors de la région', 'Nom et téléphone')}
    ${champ('ecoles', 'École(s) des enfants et leur plan de sûreté')}
    ${champ('coupureEau', 'Où couper l’eau')}${champ('coupureGaz', 'Où couper le gaz')}${champ('coupureElec', 'Où couper l’électricité')}
    ${champ('animaux', 'Animaux (cage, laisse, qui s’en occupe)')}${champ('besoins', 'Besoins particuliers à prévoir')}
    <label class="large">Autres consignes<textarea rows="2" data-bind="famille.plan.autres">${esc(pl.autres || '')}</textarea></label></div></section>
  <div class="deux"><section class="carte-bloc"><h2>🎒 Kit d’urgence <small>${nk} / ${D.kit.length}</small></h2><div class="barre-prog"><span style="width:${Math.round(nk / D.kit.length * 100)}%"></span></div>
    <ul class="coches">${D.kit.map(k => `<li><label><input type="checkbox" data-a="kit" data-k="${k.id}" ${kit[k.id] ? 'checked' : ''}> ${esc(k.t)}</label></li>`).join('')}</ul>
    <p class="muted petit">Gardez le kit dans un sac facile à attraper, vérifiez les dates et les piles une fois par an.</p></section>
  <section class="carte-bloc"><h2>☎️ Numéros utiles</h2><table class="tab">${D.numeros.map(n => `<tr><td class="gros-num">${n.n}</td><td>${esc(n.t)}</td></tr>`).join('')}</table>
    <h3>Mes contacts</h3>${(S.famille.contacts || []).map((c, k) => `<div class="ligne"><input data-bind="famille.contacts.${k}.nom" value="${esc(c.nom || '')}" placeholder="Nom"><input data-bind="famille.contacts.${k}.tel" value="${esc(c.tel || '')}" placeholder="Téléphone"><button class="btn mini danger" data-a="supContact" data-k="${k}">✕</button></div>`).join('')}
    <button class="btn" data-a="ajoutContact">➕ Ajouter un contact</button>
    <p class="petit">FR-Alert : en cas de danger grave, les autorités envoient un message sur tous les téléphones de la zone, sans inscription.</p></section></div>
  <section class="carte-bloc"><h2>✅ Bons réflexes par risque</h2>${D.risques.map(r => `<details><summary>${r.icone} <b>${esc(r.nom)}</b></summary><ul class="liste">${r.reflexes.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}</section>`;
}

/* ---------- mode enfants ---------- */
let SIMPLE = null;
function vue_simple() {
  const p = S.profils.find(x => x.id === S.profilActif) || S.profils[0];
  let h = `<div class="simple-haut"><div class="avatars">${S.profils.map(x => `<button class="av ${x.id === p.id ? 'actif' : ''}" data-a="profilActif" data-id="${x.id}">${esc(x.avatar)}<small>${esc(x.nom)}</small></button>`).join('')}</div>
    <button class="btn" data-a="modeSimple">↩️ Mode complet</button></div>`;
  if (VUE === 'apprendre') return h + quizHTML(true);
  if (SIMPLE === '__num') return h + `<div class="simple-fiche" style="--c:#c0392b"><div class="emoji">☎️</div><h1>Les numéros à connaître</h1>
      <div class="nums">${D.numeros.slice(0, 4).map(n => `<div><b>${n.n}</b><span>${esc(n.t)}</span></div>`).join('')}</div>
      <p class="grand">J’appelle, je dis mon nom, où je suis et ce qui se passe. Je ne raccroche pas le premier.</p>
      <button class="btn prim gros" data-a="simpleRetour">⬅️ Retour</button></div>`;
  if (SIMPLE) {
    const r = D.risques.find(x => x.id === SIMPLE);
    return h + `<div class="simple-fiche" style="--c:${r.couleur}"><div class="emoji">${r.icone}</div><h1>${esc(r.nom)}</h1><p class="grand">${esc(r.enfant)}</p>
      <h2>Ce que je fais :</h2><ol class="grand">${r.reflexes.slice(0, 3).map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      <button class="btn prim gros" data-a="simpleRetour">⬅️ Retour</button></div>`;
  }
  return h + `<h1 class="simple-titre">Les dangers de la nature</h1><div class="tuiles-simple">${D.risques.map(r => `<button style="--c:${r.couleur}" data-a="simpleRisque" data-id="${r.id}"><span>${r.icone}</span>${esc(r.nom)}</button>`).join('')}
    <button style="--c:#2e7d4f" data-a="simpleQuizAccueil"><span>🏆</span>Le quiz</button><button style="--c:#c0392b" data-a="simpleNumeros"><span>☎️</span>Les numéros</button></div>`;
}

/* ================= 10. APPRENDRE ================= */
function vue_apprendre() {
  const ong = ONGLET.apprendre || 'fiches';
  let h = `<header class="titre"><h1>Apprendre</h1><nav class="onglets">${[['fiches', '📖 Comment ça marche'], ['frise', '🕰️ Grandes catastrophes'], ['quiz', '🏆 Quiz']].map(([k, t]) => `<button data-a="onglet" data-o="apprendre" data-v="${k}" class="${ong === k ? 'actif' : ''}">${t}</button>`).join('')}</nav></header>`;
  if (ong === 'fiches') return h + `<div class="grille-fiches">${D.risques.map(r => `<article class="fiche-r" style="--c:${r.couleur}"><h2>${r.icone} ${esc(r.nom)}</h2><p><b>${esc(r.court)}</b></p><p>${esc(r.comment)}</p></article>`).join('')}</div>`;
  if (ong === 'frise') {
    const f = ONGLET.frise || 'tous';
    const L = D.histoire.filter(e => f === 'tous' || e.r === f);
    return h + `<div class="actions filtres"><select data-a="filtreFrise"><option value="tous">Tous les risques</option>${D.risques.map(r => `<option value="${r.id}" ${f === r.id ? 'selected' : ''}>${r.icone} ${esc(r.nom)}</option>`).join('')}</select></div>
      <ol class="frise">${L.map(e => { const r = D.risques.find(x => x.id === e.r); return `<li style="--c:${r.couleur}"><span class="annee">${e.a}</span><div><b>${r.icone} ${esc(e.t)}</b> <small class="muted">${esc(e.lieu)}</small><p>${esc(e.d)}</p></div></li>`; }).join('')}</ol>`;
  }
  return h + quizHTML(false);
}
/* ================= 11. ASSISTANT IA ================= */
let IA_IMG = null, IA_BUSY = false;
function vue_ia() {
  const sansCle = MODE !== 'claude' && !S.reglages.geminiKey;
  const hist = S.ia.historique;
  return `<header class="titre"><h1>Assistant IA</h1>${lieuOpt()}</header>
  ${sansCle ? `<div class="info">Collez votre clé Gemini gratuite dans <a href="#reglages">Réglages</a> pour activer l’assistant.</div>` : ''}
  <div class="info petit">L’assistant connaît les données du lieu choisi. Ses réponses sont des <b>estimations</b> : en cas de danger, suivez les consignes officielles. ${MODE === 'claude' ? 'Sur cette page, l’IA passe par Claude.' : 'IA : Google Gemini.'}</div>
  <section class="carte-bloc chat"><div class="fil" id="fil">${hist.length ? hist.map(m => `<div class="msg ${m.role}">${m.image ? `<img src="${m.image}" alt="">` : ''}${esc(m.texte).replace(/\n/g, '<br>')}</div>`).join('') : '<p class="muted">Exemples : « Puis-je terrasser demain sur ce chantier ? », « Quels risques pour ma maison ? », « Comment protéger ce talus de 4 m en pente 3/2 ? »</p>'}
    ${IA_BUSY ? '<div class="msg ia">⏳ Réflexion…</div>' : ''}</div>
  <form class="ligne" data-form="ia"><label class="btn" title="Joindre une photo">📷<input type="file" accept="image/*" hidden data-a="iaImage"></label>${IA_IMG ? '<span class="chip">📎 photo jointe <button type="button" class="btn mini" data-a="iaSansImage">✕</button></span>' : ''}
  <input name="q" placeholder="Votre question…" ${sansCle ? 'disabled' : ''} autocomplete="off"><button class="btn prim" ${sansCle || IA_BUSY ? 'disabled' : ''}>Envoyer</button></form>
  ${hist.length ? '<div class="actions"><button class="btn mini" data-a="iaEffacer">Effacer la conversation</button></div>' : ''}</section>`;
}

/* ================= 12. RÉGLAGES ================= */
function vue_reglages() {
  const R = S.reglages, b = (k, t, type = 'text', extra = '') => `<label>${t}<input type="${type}" data-bind="reglages.${k}" value="${esc(R[k] ?? '')}" ${extra}></label>`;
  return `<header class="titre"><h1>Réglages</h1><span class="muted">Version ${VERSION}</span></header>
  <section class="carte-bloc"><h2>🔑 Clés (gratuites)</h2><div class="formu">
    ${b('geminiKey', 'Clé Google Gemini (assistant IA)', 'password', 'autocomplete="off"')}
    ${b('geminiModel', 'Modèle Gemini', 'text')}
    ${b('mfKey', 'Clé Météo-France « Vigilance » (facultative)', 'password', 'autocomplete="off"')}
    ${b('georisquesToken', 'Jeton Géorisques (facultatif, si l’API le demande)', 'password', 'autocomplete="off"')}</div>
    <ul class="liste petit"><li>Gemini : sur <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" data-a="lienExt">aistudio.google.com/apikey</a>, connectez-vous avec votre compte Google puis « Create API key ».</li>
    <li>Météo-France : créez un compte sur <a href="https://portail-api.meteofrance.fr" target="_blank" rel="noopener" data-a="lienExt">portail-api.meteofrance.fr</a>, abonnez-vous à l’API « Données Publiques Vigilance », puis générez une clé « API Key ».</li>
    <li>Géorisques, Open-Meteo, Hub'Eau, séismes et volcans : aucune clé nécessaire.</li></ul></section>
  <section class="carte-bloc"><h2>🎛️ Affichage et alertes</h2><div class="formu">
    <label>Thème<select data-bind="reglages.theme" data-apres="rendre"><option value="auto" ${R.theme === 'auto' ? 'selected' : ''}>Automatique</option><option value="clair" ${R.theme === 'clair' ? 'selected' : ''}>Clair</option><option value="sombre" ${R.theme === 'sombre' ? 'selected' : ''}>Sombre</option></select></label>
    ${b('rayon', 'Rayon de surveillance des séismes (km)', 'number', 'data-num min="10" max="2000"')}
    ${b('magMin', 'Magnitude minimale affichée', 'number', 'data-num step="0.5" min="1" max="7"')}
    <label>Vérifier les mises à jour au démarrage<select data-bind="reglages.majAuto" data-bool-sel><option value="true" ${R.majAuto ? 'selected' : ''}>Oui</option><option value="false" ${!R.majAuto ? 'selected' : ''}>Non</option></select></label></div>
    <h3>Seuils de pluie par défaut pour le terrassement (mm)</h3><div class="formu quatre">
    ${['o72|Orange 72 h', 'r72|Rouge 72 h', 'o24|Orange prévu 24 h', 'r24|Rouge prévu 24 h'].map(x => { const [k, t] = x.split('|'); return `<label>${t}<input type="number" data-num data-bind="reglages.seuils.${k}" value="${R.seuils[k]}"></label>`; }).join('')}</div></section>
  <section class="carte-bloc"><h2>💾 Sauvegarde</h2><p>${MODE === 'app' ? 'Vos données sont enregistrées automatiquement sur cet ordinateur (une copie de secours par jour est gardée).' : MODE === 'claude' ? 'Sur cette page, les données restent dans ce navigateur seulement : exportez pour les garder.' : ''}</p>
    <div class="actions"><button class="btn prim" data-a="exporter">⬇️ Exporter la sauvegarde (JSON)</button><label class="btn">⬆️ Importer une sauvegarde<input type="file" accept=".json,application/json" hidden data-a="importer"></label>
    <button class="btn" data-a="copierSauvegarde">📋 Copier la sauvegarde</button><button class="btn" data-a="csvLieux">⬇️ Lieux en CSV</button></div>
    ${MODE === 'app' ? '<div class="actions"><button class="btn" data-a="dossierDonnees">📂 Ouvrir le dossier des données</button></div>' : ''}</section>
  <section class="carte-bloc"><h2>🔄 Mises à jour</h2><p>Dépôt GitHub : <a href="https://github.com/${DEPOT}" target="_blank" rel="noopener" data-a="lienExt">${DEPOT}</a> — compatible Relais.</p>${P.peutInternet() ? '<button class="btn" data-a="verifMaj">Vérifier maintenant</button>' : ''}</section>
  <section class="carte-bloc"><h2>📚 Sources des données</h2><ul class="liste petit">
    <li>Géorisques (ministère de la Transition écologique, BRGM) : risques, CatNat, PPR, zonage sismique, argiles, couches cartographiques</li>
    <li>Open-Meteo : pluie, température, humidité, vent (prévisions et 31 derniers jours)</li>
    <li>Hub'Eau hydrométrie (réseau Vigicrues) : hauteurs des rivières en temps réel</li>
    <li>Météo-France : vigilance (avec clé)</li><li>CSEM / EMSC (et USGS en secours) : séismes</li><li>Smithsonian Global Volcanism Program : activité volcanique</li>
    <li>IGN Géoplateforme : fond de carte et recherche d’adresse</li></ul>
    <p class="petit">La Vigie des Risques ne remplace pas les alertes officielles (FR-Alert, préfecture, mairie, Vigicrues, Météo-France).</p></section>`;
}

/* ================= rapports ================= */
function rapport(titre, corps) {
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${esc(titre)}</title><style>
  body{font-family:Georgia,serif;color:#222;margin:28px;font-size:12px}h1{font-size:20px;border-bottom:3px solid #c46a2b;padding-bottom:6px}h2{font-size:15px;color:#7a4a1e;margin-top:20px}
  table{border-collapse:collapse;width:100%;margin:6px 0}td,th{border:1px solid #ccc;padding:4px 6px;text-align:left;vertical-align:top}th{background:#f3ece2}
  .n1{color:#2e7d4f}.n2{color:#a68400}.n3{color:#d06a00}.n4{color:#c0392b}.muted{color:#777}img{max-width:46%;margin:4px;border:1px solid #ccc}.pied{margin-top:24px;font-size:10px;color:#777;border-top:1px solid #ccc;padding-top:6px}
  </style></head><body><h1>${esc(titre)}</h1>${corps}<div class="pied">La Vigie des Risques ${VERSION} — édité le ${fmtDH(new Date())}. Les estimations sont signalées comme telles ; ce document ne remplace ni l’état des risques réglementaire ni une étude de sol.</div></body></html>`;
}
function rapportFiche(l) {
  const f = l.fiche;
  return `<p>${esc(l.adresse || '')}<br>GPS ${fmtNb(l.lat, 5)}, ${fmtNb(l.lon, 5)} — commune ${esc(f.commune || '')} (${esc(f.insee || '')})</p>
  <h2>Risques recensés</h2><p>${f.risques.map(esc).join(' · ') || 'Aucun'}</p>
  <table><tr><th>Zone sismique</th><td>${f.seisme ? esc(f.seisme.zone) : '–'}</td></tr><tr><th>Retrait-gonflement des argiles</th><td>${f.argile ? esc(f.argile.exposition) : '–'}</td></tr></table>
  ${f.ppr.length ? `<h2>Plans de prévention</h2><ul>${f.ppr.map(p => `<li>${esc(p.nom)} ${esc(p.etat)}</li>`).join('')}</ul>` : ''}
  <h2>Arrêtés de catastrophe naturelle (${f.catnat.length})</h2><table><tr><th>Risque</th><th>Début</th><th>Fin</th><th>JO</th></tr>${f.catnat.map(c => `<tr><td>${esc(c.risque)}</td><td>${esc(c.debut)}</td><td>${esc(c.fin)}</td><td>${esc(c.jo)}</td></tr>`).join('')}</table>
  <p class="muted">Source : Géorisques, données du ${fmtDH(f.date)}.</p>`;
}
