// La Vigie des Risques — cœur : plateforme, données, services
'use strict';
const VERSION = '2.0.0';
const DEPOT = 'didail84/vigie-des-risques';
const MODE = window.vigie ? 'app' : (window.VIGIE_CLAUDE ? 'claude' : 'web');

/* ---------- utilitaires ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const r1 = n => Math.round(n * 10) / 10;
const fmtNb = (n, d = 1) => (n == null || isNaN(n)) ? '–' : Number(n).toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const fmtDate = d => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '–';
const fmtDH = d => d ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '–';
const jourCourt = iso => new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
const isoJour = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
function distKm(a, b, c, d) { const R = 6371, t = Math.PI / 180; const x = Math.sin((c - a) * t / 2) ** 2 + Math.cos(a * t) * Math.cos(c * t) * Math.sin((d - b) * t / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); }

function toast(msg, type = 'info') {
  const z = $('#toasts'); if (!z) return;
  const e = document.createElement('div'); e.className = 'toast ' + type; e.textContent = msg; z.appendChild(e);
  setTimeout(() => e.classList.add('out'), 3800); setTimeout(() => e.remove(), 4400);
}

/* ---------- état ---------- */
const PROFILS_DEFAUT = [
  { id: 'didier', nom: 'Didier', avatar: '👷', enfant: false, niveau: 'a' },
  { id: 'epouse', nom: 'Mon épouse', avatar: '👩‍🏫', enfant: false, niveau: 'a' },
  { id: 'enfant1', nom: 'Grand (10 ans)', avatar: '🧒', enfant: true, niveau: 'm' },
  { id: 'enfant2', nom: 'Moyen (8 ans)', avatar: '👦', enfant: true, niveau: 'm' },
  { id: 'enfant3', nom: 'Petit (5 ans)', avatar: '🧸', enfant: true, niveau: 'p' }
];
const SEUILS_DEFAUT = { o72: 20, r72: 40, o24: 10, r24: 25 };
const TYPES_DEFAUT = { chantier: true, riviere: true, vigilance: true, seisme: true, feu: false, gel: false };
function etatVide() {
  return {
    format: 'vigie-des-risques', version: VERSION, cree: new Date().toISOString(),
    profils: PROFILS_DEFAUT.map(p => ({ ...p })), profilActif: 'didier',
    lieux: [],
    famille: { plan: {}, kit: {}, contacts: [] },
    quiz: { scores: {}, badges: {}, defis: [] },
    ia: { historique: [] },
    livres: {},
    cache: { seismes: null, volcans: null, vigilance: null },
    reglages: { geminiKey: '', geminiModel: 'gemini-2.5-flash', mfKey: '', georisquesToken: '', theme: 'auto',
      magMin: 2.5, rayon: 150, seuils: { ...SEUILS_DEFAUT }, majAuto: true, modeSimple: false,
      veilleFond: true, demarrage: false, frequence: 30, silenceDebut: '22:00', silenceFin: '05:00',
      bulletinActif: true, bulletinHeure: '05:30', bulletinMail: '', smtpUser: '', smtpPass: '',
      alertesTypes: { ...TYPES_DEFAUT }, seuilRiviere: 10, seuilSeisme: 3, tailleTexte: 'normal', accent: '#C8641E',
      accueil: 'accueil', equipe: [] },
    historique: [], etatAlertes: {}, sources: {}, derniereActu: null, dernierBulletin: null
  };
}
let S = etatVide();
function fusion(base, x) {
  if (!x || typeof x !== 'object') return base;
  const o = { ...base, ...x };
  o.reglages = { ...base.reglages, ...(x.reglages || {}) };
  o.reglages.seuils = { ...SEUILS_DEFAUT, ...((x.reglages || {}).seuils || {}) };
  o.reglages.alertesTypes = { ...TYPES_DEFAUT, ...((x.reglages || {}).alertesTypes || {}) };
  if (!Array.isArray(o.reglages.equipe)) o.reglages.equipe = [];
  if (!Array.isArray(o.historique)) o.historique = [];
  o.etatAlertes = o.etatAlertes || {}; o.sources = o.sources || {};
  o.famille = { ...base.famille, ...(x.famille || {}) };
  o.cache = { ...base.cache, ...(x.cache || {}) };
  o.quiz = { scores: {}, badges: {}, defis: [], ...(x.quiz || {}) };
  o.ia = { historique: [], ...(x.ia || {}) };
  if (!Array.isArray(o.profils) || !o.profils.length) o.profils = base.profils;
  o.profils.forEach(p => { if (!p.niveau) p.niveau = p.enfant ? (/5 ans|petit/i.test(p.nom) ? 'p' : 'm') : 'a'; });
  if (!Array.isArray(o.lieux)) o.lieux = [];
  o.lieux.forEach(l => { if (l.type === 'chantier') l.chantier = { journal: [], photos: [], seuils: { ...o.reglages.seuils }, ...(l.chantier || {}) }; });
  return o;
}

/* ---------- plateforme ---------- */
const P = {
  async charger() {
    try {
      if (MODE === 'app') return await window.vigie.charger();
      const t = localStorage.getItem('vigie-donnees'); return t ? JSON.parse(t) : null;
    } catch { return null; }
  },
  async enregistrer(json) {
    if (MODE === 'app') return window.vigie.enregistrer(json);
    try { localStorage.setItem('vigie-donnees', json); } catch { /* stockage indisponible */ }
  },
  async fetch(url, opts = {}) {
    const t0 = Date.now(), src = nomSource(url);
    try { const r = await this._fetch(url, opts); if (src) S.sources[src] = { ok: true, ms: Date.now() - t0, date: new Date().toISOString() }; return r; }
    catch (e) { if (src && e.message !== 'HORS_LIGNE_CLAUDE') S.sources[src] = { ok: false, ms: Date.now() - t0, date: new Date().toISOString(), msg: e.message }; throw e; }
  },
  async _fetch(url, opts = {}) {
    if (MODE === 'app') {
      const r = await window.vigie.fetch(url, opts);
      if (!r.ok) throw new Error('HTTP ' + r.status + (r.erreur ? ' — ' + r.erreur : ''));
      return r.text;
    }
    if (MODE === 'claude') throw new Error('HORS_LIGNE_CLAUDE');
    if (window.VIGIE_MOCK) { const t = await window.VIGIE_MOCK(url, opts); if (t == null) throw new Error('HTTP 404'); return t; }
    const r = await fetch(url, { method: opts.method || 'GET', headers: opts.headers, body: opts.body });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.text();
  },
  async json(url, opts) { return JSON.parse(await this.fetch(url, opts)); },
  peutInternet() { return MODE !== 'claude'; },
  async fichier(nom, contenu, type = 'text/plain') {
    if (MODE === 'app') return window.vigie.sauverFichier(nom, contenu);
    if (MODE === 'claude') {
      const d = await claudeUse('downloads');
      if (!d) { toast("Téléchargement indisponible sur cette page : utilisez « Copier ».", 'warn'); return false; }
      try { await d.save({ filename: nom, data: new Blob([contenu], { type }) }); return true; } catch { toast('Téléchargement annulé.', 'warn'); return false; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([contenu], { type })); a.download = nom; a.click(); return true;
  },
  async pdf(html, nom) {
    if (MODE === 'app') return window.vigie.pdf(html, nom);
    return this.fichier(nom.replace(/\.pdf$/, '.html'), html, 'text/html');
  },
  ouvrir(url) {
    if (MODE === 'app') return window.vigie.ouvrir(url);
    const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.click();
  }
};
const SOURCES = [['georisques', 'Géorisques'], ['open-meteo', 'Open-Meteo (pluie)'], ['hubeau', 'Hub’Eau (rivières)'], ['meteofrance', 'Météo-France vigilance'],
  ['seismicportal', 'Séismes (CSEM)'], ['usgs', 'Séismes (USGS, secours)'], ['volcano.si.edu', 'Volcans (Smithsonian)'], ['geopf', 'Adresses et carte (IGN)'],
  ['api-adresse', 'Adresses (IGN)'], ['rainviewer', 'Radar de pluie'], ['generativelanguage', 'Gemini (IA)'], ['api.github.com', 'Mises à jour (GitHub)']];
function nomSource(url) { const s = SOURCES.find(([k]) => url.includes(k)); return s ? s[1] : null; }
const _claude = {};
function claudeUse(nom) {
  if (!window.claude || !window.claude.use) return Promise.resolve(null);
  if (!_claude[nom]) _claude[nom] = window.claude.use(nom).catch(() => null);
  return _claude[nom];
}

let _tSauve;
function sauver() {
  clearTimeout(_tSauve);
  _tSauve = setTimeout(() => { S.modifie = new Date().toISOString(); P.enregistrer(JSON.stringify(S)); }, 500);
}

/* ---------- géocodage ---------- */
async function geocoder(q) {
  const m = q.trim().match(/^(-?\d+(?:[.,]\d+)?)\s*[,; ]\s*(-?\d+(?:[.,]\d+)?)$/);
  if (m) {
    const lat = +m[1].replace(',', '.'), lon = +m[2].replace(',', '.');
    let label = `Point GPS ${lat.toFixed(5)}, ${lon.toFixed(5)}`;
    let extra = {};
    try { const r = await inverser(lat, lon); if (r) { label = r.label + ' (point GPS)'; extra = r; } } catch { /* sans adresse */ }
    return [{ ...extra, label, lat, lon }];
  }
  const urls = [
    'https://data.geopf.fr/geocodage/search?limit=6&q=' + encodeURIComponent(q),
    'https://api-adresse.data.gouv.fr/search/?limit=6&q=' + encodeURIComponent(q)
  ];
  let err;
  for (const u of urls) {
    try { const j = await P.json(u); return (j.features || []).map(feat); } catch (e) { err = e; }
  }
  throw err;
}
function feat(f) {
  const p = f.properties || {}; const [lon, lat] = f.geometry.coordinates;
  return { label: p.label, lat, lon, insee: p.citycode, commune: p.city, dep: (p.context || '').split(',')[0].trim() };
}
async function inverser(lat, lon) {
  for (const u of [`https://data.geopf.fr/geocodage/reverse?lon=${lon}&lat=${lat}&limit=1`, `https://api-adresse.data.gouv.fr/reverse/?lon=${lon}&lat=${lat}`]) {
    try { const j = await P.json(u); if (j.features && j.features[0]) return feat(j.features[0]); } catch { /* suivant */ }
  }
  return null;
}
function depDe(lieu) {
  if (lieu.dep) return lieu.dep;
  const i = lieu.insee || (lieu.fiche && lieu.fiche.insee) || '';
  if (!i) return '';
  if (i.startsWith('97')) return i.slice(0, 3);
  return i.slice(0, 2);
}

/* ---------- Géorisques ---------- */
const GR = 'https://www.georisques.gouv.fr/api/v1/';
function grHeaders() { return S.reglages.georisquesToken ? { Authorization: 'Bearer ' + S.reglages.georisquesToken } : {}; }
async function ficheRisques(lieu) {
  const ll = `latlon=${lieu.lon},${lieu.lat}`;
  const h = { headers: grHeaders() };
  const [risq, sism, rga, catnat] = await Promise.allSettled([
    P.json(GR + 'gaspar/risques?' + ll, h),
    P.json(GR + 'zonage_sismique?' + ll, h),
    P.json(GR + 'rga?' + ll, h),
    P.json(GR + 'gaspar/catnat?page_size=100&' + ll, h)
  ]);
  if ([risq, sism, rga, catnat].every(x => x.status === 'rejected')) throw risq.reason;
  const f = { date: new Date().toISOString(), source: 'Géorisques', risques: [], catnat: [], ppr: [] };
  if (risq.status === 'fulfilled' && risq.value.data && risq.value.data[0]) {
    const d = risq.value.data[0];
    f.insee = d.code_insee; f.commune = d.libelle_commune;
    f.risques = (d.risques_detail || []).map(r => r.libelle_risque_long).filter(Boolean);
  }
  if (sism.status === 'fulfilled' && sism.value.data && sism.value.data[0]) {
    const d = sism.value.data[0]; f.seisme = { code: d.code_zone, zone: d.zone_sismicite };
    f.insee = f.insee || d.code_insee; f.commune = f.commune || d.libelle_commune;
  }
  if (rga.status === 'fulfilled' && rga.value) f.argile = { code: rga.value.codeExposition, exposition: rga.value.exposition };
  if (catnat.status === 'fulfilled' && catnat.value.data) {
    f.catnat = catnat.value.data.map(c => ({ risque: c.libelle_risque_jo, debut: c.date_debut_evt, fin: c.date_fin_evt, jo: c.date_publication_jo, code: c.code_national_catnat }))
      .sort((a, b) => frVersIso(b.debut).localeCompare(frVersIso(a.debut)));
  }
  if (f.insee) {
    try {
      const j = await P.json(GR + 'gaspar/pprn?code_insee=' + f.insee, h);
      const liste = j.data || j.content || [];
      f.ppr = liste.map(p => ({ nom: p.libPpr || p.nom || p.libelle || p.lib_ppr || 'Plan de prévention', etat: p.etatRevision || p.etat || '', id: p.idGaspar || p.id_gaspar || '' })).slice(0, 30);
    } catch { /* PPR facultatif */ }
  }
  lieu.fiche = f;
  if (!lieu.insee) lieu.insee = f.insee;
  return f;
}
const frVersIso = s => { const m = (s || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : (s || ''); };

/* ---------- Météo (Open-Meteo) ---------- */
async function meteo(lieu) {
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${lieu.lat}&longitude=${lieu.lon}` +
    '&daily=precipitation_sum,temperature_2m_max,temperature_2m_min,relative_humidity_2m_min,wind_gusts_10m_max' +
    '&hourly=precipitation,temperature_2m,wind_gusts_10m&past_days=31&forecast_days=7&timezone=Europe%2FParis';
  const j = await P.json(u);
  const now = Date.now();
  const H = j.hourly.time.map((t, i) => ({ t: new Date(t).getTime(), p: j.hourly.precipitation[i] || 0,
    temp: (j.hourly.temperature_2m || [])[i], raf: (j.hourly.wind_gusts_10m || [])[i] }));
  const somme = (de, a) => r1(H.filter(x => x.t > de && x.t <= a).reduce((s, x) => s + x.p, 0));
  const hr = 3600e3;
  const cumul = { p24: somme(now - 24 * hr, now), p48: somme(now - 48 * hr, now), p72: somme(now - 72 * hr, now),
    p7j: somme(now - 168 * hr, now), p30j: somme(now - 720 * hr, now), n24: somme(now, now + 24 * hr), n48: somme(now, now + 48 * hr) };
  const D = j.daily;
  const daily = D.time.map((t, i) => ({ jour: t, pluie: D.precipitation_sum[i] ?? 0, tmax: D.temperature_2m_max[i], tmin: D.temperature_2m_min[i], hr: D.relative_humidity_2m_min[i], rafales: D.wind_gusts_10m_max[i] }));
  const auj = isoJour(new Date());
  const passe = daily.filter(d => d.jour < auj);
  let joursSec = 0; for (let i = passe.length - 1; i >= 0 && passe[i].pluie < 2; i--) joursSec++;
  const feu = daily.filter(d => d.jour >= auj).slice(0, 3).map((d, k) => ({ jour: d.jour, ...indiceFeu(d, joursSec + (k > 0 ? (daily.filter(x => x.jour >= auj && x.jour < d.jour).every(x => x.pluie < 2) ? k : 0) : 0)) }));
  const m = { date: new Date().toISOString(), source: 'Open-Meteo', cumul, daily, joursSec, feu, frise: friseHoraire(H, lieu) };
  lieu.meteo = m;
  if (lieu.type === 'chantier') journalAuto(lieu);
  return m;
}
function friseHoraire(H, lieu) {
  const s = (lieu.chantier && lieu.chantier.seuils) || S.reglages.seuils;
  const h3 = 3 * 3600e3, debut = Math.floor(Date.now() / h3) * h3, out = [];
  for (let k = 0; k < 24; k++) {
    const a = debut + k * h3, b = a + h3;
    const x = H.filter(v => v.t >= a && v.t < b);
    if (!x.length) continue;
    const pluie = r1(x.reduce((t, v) => t + v.p, 0));
    const avant = H.filter(v => v.t >= a - 24 * 3600e3 && v.t < a).reduce((t, v) => t + v.p, 0);
    const temps = x.map(v => v.temp).filter(v => v != null), rafs = x.map(v => v.raf).filter(v => v != null);
    const tmin = temps.length ? Math.min(...temps) : null, raf = rafs.length ? Math.max(...rafs) : null;
    const go = pluie < 0.5 && avant < s.o24 && (raf == null || raf < 60) && (tmin == null || tmin > 0);
    out.push({ t: a, pluie, avant: r1(avant), tmin: tmin != null ? r1(tmin) : null, raf: raf != null ? Math.round(raf) : null, go });
  }
  return out;
}
function prochainGo(lieu) { const f = lieu.meteo && lieu.meteo.frise; const g = f && f.find(x => x.go); return g ? g.t : null; }
function indiceFeu(d, joursSec) {
  const n = (v, bornes) => bornes.filter(b => v >= b).length;
  const t = n(d.tmax ?? 0, [20, 25, 30, 35]);
  const h = 4 - n(d.hr ?? 100, [20, 30, 40, 60]);
  const v = n(d.rafales ?? 0, [20, 40, 60, 80]);
  const s = n(joursSec, [3, 7, 15, 30]);
  const pluie = (d.pluie || 0) >= 5 ? -3 : 0;
  const score = Math.max(0, t + h + v + s + pluie);
  const niveau = score >= 12 ? 4 : score >= 9 ? 3 : score >= 5 ? 2 : 1;
  return { score, niveau, details: { chaleur: t, secheresseAir: h, vent: v, joursSec: s } };
}
const NIV = ['', 'Faible', 'Modéré', 'Élevé', 'Très élevé'];
const NIVC = ['', 'vert', 'jaune', 'orange', 'rouge'];

function verdictTerrassement(lieu) {
  const m = lieu.meteo; if (!m) return null;
  const s = (lieu.chantier && lieu.chantier.seuils) || S.reglages.seuils;
  const c = m.cumul, raisons = [];
  let niv = 1;
  if (c.p72 >= s.r72) { niv = 4; raisons.push(`${fmtNb(c.p72)} mm tombés en 72 h (seuil rouge ${s.r72})`); }
  else if (c.p72 >= s.o72) { niv = Math.max(niv, 3); raisons.push(`${fmtNb(c.p72)} mm tombés en 72 h (seuil orange ${s.o72})`); }
  if (c.n24 >= s.r24) { niv = 4; raisons.push(`${fmtNb(c.n24)} mm prévus sur 24 h (seuil rouge ${s.r24})`); }
  else if (c.n24 >= s.o24) { niv = Math.max(niv, 3); raisons.push(`${fmtNb(c.n24)} mm prévus sur 24 h (seuil orange ${s.o24})`); }
  const auj = m.daily.find(d => d.jour === isoJour(new Date()));
  if (auj && auj.tmin != null && auj.tmin < 0) { niv = Math.max(niv, 2); raisons.push(`gel prévu (${fmtNb(auj.tmin)} °C)`); }
  if (auj && auj.rafales >= 60) { niv = Math.max(niv, 3); raisons.push(`rafales ${fmtNb(auj.rafales, 0)} km/h (levage)`); }
  const libelle = niv >= 4 ? 'Pas go' : niv === 3 ? 'Prudence' : niv === 2 ? 'Go avec précautions' : 'Go';
  return { niv, libelle, raisons: raisons.length ? raisons : ['sol ressuyé, pas de pluie forte prévue'] };
}
function journalAuto(lieu) {
  const j = lieu.chantier.journal; const auj = isoJour(new Date());
  lieu.meteo.daily.filter(d => d.jour < auj).slice(-14).forEach(d => {
    const e = j.find(x => x.date === d.jour);
    if (!e) j.push({ date: d.jour, pluie: r1(d.pluie), source: 'auto' });
    else if (e.source === 'auto') e.pluie = r1(d.pluie);
  });
  j.sort((a, b) => b.date.localeCompare(a.date));
}

/* ---------- Crues (Hub'Eau) ---------- */
async function crues(lieu) {
  const u = `https://hubeau.eaufrance.fr/api/v2/hydrometrie/referentiel/stations?latitude=${lieu.lat}&longitude=${lieu.lon}&distance=25&en_service=true&size=20&format=json`;
  const j = await P.json(u);
  const st = (j.data || []).map(s => ({ code: s.code_station, nom: s.libelle_station, riviere: s.libelle_cours_eau, lat: s.latitude_station, lon: s.longitude_station,
    dist: distKm(lieu.lat, lieu.lon, s.latitude_station, s.longitude_station) })).sort((a, b) => a.dist - b.dist).slice(0, 3);
  for (const s of st) {
    try {
      const o = await P.json(`https://hubeau.eaufrance.fr/api/v2/hydrometrie/observations_tr?code_entite=${s.code}&grandeur_hydro=H&size=300&sort=desc&format=json`);
      const obs = (o.data || []).map(x => ({ t: new Date(x.date_obs).getTime(), h: x.resultat_obs / 1000 })).filter(x => !isNaN(x.h));
      if (obs.length) {
        const der = obs[0]; const avant = (h) => obs.find(x => x.t <= der.t - h * 3600e3);
        const a6 = avant(6), a24 = avant(24);
        s.h = r2(der.h); s.t = der.t; s.v6 = a6 ? r2(der.h - a6.h) : null; s.v24 = a24 ? r2(der.h - a24.h) : null;
        s.serie = obs.slice(0, 200).reverse().map(x => [x.t, r2(x.h)]).filter((_, i, a) => i % 4 === 0 || i === a.length - 1);
      }
    } catch { /* station muette */ }
  }
  lieu.crues = { date: new Date().toISOString(), source: "Hub'Eau / Vigicrues", stations: st };
  return lieu.crues;
}
const r2 = n => Math.round(n * 100) / 100;
function tendanceCrue(lieu) {
  const st = lieu.crues && lieu.crues.stations.filter(s => s.h != null);
  if (!st || !st.length) return null;
  const pire = st.reduce((a, s) => ((s.v6 ?? 0) > (a.v6 ?? 0) ? s : a), st[0]);
  const v = pire.v6 ?? 0;
  const niv = v >= 0.5 ? 4 : v >= 0.2 ? 3 : v >= 0.05 ? 2 : 1;
  return { niv, station: pire, texte: v > 0.02 ? `${pire.riviere || pire.nom} monte : +${fmtNb(v * 100, 0)} cm en 6 h` : `${pire.riviere || pire.nom} stable` };
}

/* ---------- Vigilance Météo-France (clé facultative) ---------- */
const PHENO = { 1: 'Vent', 2: 'Pluie-inondation', 3: 'Orages', 4: 'Crues', 5: 'Neige-verglas', 6: 'Canicule', 7: 'Grand froid', 8: 'Avalanches', 9: 'Vagues-submersion' };
async function vigilance() {
  if (!S.reglages.mfKey) return null;
  const j = await P.json('https://public-api.meteofrance.fr/public/DPVigilance/v1/cartevigilance/encours', { headers: { apikey: S.reglages.mfKey, accept: 'application/json' } });
  const per = (j.product && j.product.periods) || [];
  const p0 = per.find(p => p.echeance === 'J') || per[0];
  const deps = {};
  ((p0 && p0.timelaps && p0.timelaps.domain_ids) || []).forEach(d => {
    deps[d.domain_id] = { max: +d.max_color_id, phen: (d.phenomenon_items || []).filter(x => +x.phenomenon_max_color_id > 1).map(x => ({ nom: PHENO[+x.phenomenon_id] || ('Phénomène ' + x.phenomenon_id), c: +x.phenomenon_max_color_id })) };
  });
  S.cache.vigilance = { date: new Date().toISOString(), deps };
  return S.cache.vigilance;
}

/* ---------- Séismes ---------- */
async function seismes(jours = 7) {
  const debut = isoJour(new Date(Date.now() - jours * 864e5));
  let liste = [], source = 'CSEM (EMSC)';
  try {
    const j = await P.json(`https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=1500&minmag=1.5&start=${debut}`);
    liste = (j.features || []).map(f => { const p = f.properties; return { id: p.unid || f.id, t: new Date(p.time).getTime(), mag: p.mag, lieu: p.flynn_region, lat: p.lat, lon: p.lon, prof: p.depth }; });
  } catch {
    const j = await P.json('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_' + (jours > 7 ? 'month' : 'week') + '.geojson');
    source = 'USGS';
    liste = (j.features || []).map(f => ({ id: f.id, t: f.properties.time, mag: f.properties.mag, lieu: f.properties.place, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], prof: f.geometry.coordinates[2] }));
  }
  S.cache.seismes = { date: new Date().toISOString(), source, jours, liste: liste.sort((a, b) => b.t - a.t) };
  return S.cache.seismes;
}
function seismeProche(lieu, jours = 7) {
  const c = S.cache.seismes; if (!c) return null;
  const lim = Date.now() - jours * 864e5;
  const p = c.liste.filter(s => s.t >= lim && s.mag >= 2 && distKm(lieu.lat, lieu.lon, s.lat, s.lon) <= S.reglages.rayon)
    .map(s => ({ ...s, d: distKm(lieu.lat, lieu.lon, s.lat, s.lon) })).sort((a, b) => b.mag - a.mag);
  return p[0] || null;
}

/* ---------- Volcans (Smithsonian GVP) ---------- */
async function volcansActu() {
  const xml = await P.fetch('https://volcano.si.edu/news/WeeklyVolcanoRSS.xml');
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  const items = $$('item', doc).map(i => ({ titre: (i.querySelector('title') || {}).textContent || '', texte: ((i.querySelector('description') || {}).textContent || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), date: (i.querySelector('pubDate') || {}).textContent || '', lien: (i.querySelector('link') || {}).textContent || '' }));
  S.cache.volcans = { date: new Date().toISOString(), source: 'Smithsonian GVP', items };
  return S.cache.volcans;
}

/* ---------- IA ---------- */
async function iaDemander(question, { image, systeme } = {}) {
  const sys = systeme || "Tu es l'assistant de La Vigie des Risques, logiciel français sur les risques naturels pour un chef de chantier (phyto-épuration, bassins, berges, terrassement) et sa famille. Réponds en français, clairement et brièvement. Quand tu donnes une estimation, écris-le explicitement. Ne remplace jamais les consignes officielles (préfecture, Météo-France, Vigicrues) : renvoie vers elles en cas de danger.";
  if (MODE === 'claude') {
    const sample = await claudeUse('sample');
    if (!sample) throw new Error("L'IA n'est pas disponible sur cette page.");
    const opts = {};
    if (image) opts.images = [image.blob];
    const r = await sample(sys + '\n\n' + question, opts);
    return r.text;
  }
  const k = S.reglages.geminiKey;
  if (!k) throw new Error('CLE_GEMINI');
  const parts = [{ text: question }];
  if (image) parts.push({ inline_data: { mime_type: image.mime, data: image.b64 } });
  const corps = { systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts }] };
  const m = S.reglages.geminiModel || 'gemini-2.5-flash';
  const t = await P.fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(k)}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  const j = JSON.parse(t);
  const txt = (((j.candidates || [])[0] || {}).content || {}).parts;
  if (!txt) throw new Error('Réponse vide de Gemini');
  return txt.map(p => p.text || '').join('');
}
function contexteLieu(l) {
  if (!l) return '';
  const L = [`Lieu : ${l.nom} (${l.type}), ${l.adresse || ''} — GPS ${l.lat}, ${l.lon}`];
  if (l.fiche) {
    L.push(`Risques officiels (Géorisques) : ${l.fiche.risques.join(', ') || 'aucun listé'}`);
    if (l.fiche.seisme) L.push(`Zone sismique : ${l.fiche.seisme.zone}`);
    if (l.fiche.argile) L.push(`Argiles : ${l.fiche.argile.exposition}`);
    L.push(`Arrêtés CatNat : ${l.fiche.catnat.length} (derniers : ${l.fiche.catnat.slice(0, 4).map(c => c.risque + ' ' + c.debut).join(' ; ')})`);
  }
  if (l.meteo) {
    const c = l.meteo.cumul;
    L.push(`Pluie tombée : 24 h ${c.p24} mm, 72 h ${c.p72} mm, 30 j ${c.p30j} mm ; prévue : 24 h ${c.n24} mm, 48 h ${c.n48} mm. Jours sans pluie : ${l.meteo.joursSec}.`);
    L.push(`Indice feu maison (estimation) : ${l.meteo.feu.map(f => jourCourt(f.jour) + ' ' + NIV[f.niveau]).join(', ')}`);
  }
  const v = verdictTerrassement(l); if (v) L.push(`Terrassement : ${v.libelle} (${v.raisons.join(' ; ')})`);
  if (l.chantier) L.push(`Chantier : ${l.chantier.typeTravaux || ''}, notes : ${l.chantier.notes || ''}`);
  return L.join('\n');
}

/* ---------- images ---------- */
function reduireImage(file, max = 1280, q = 0.75) {
  return new Promise((ok, ko) => {
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        ok(c.toDataURL('image/jpeg', q));
      };
      img.onerror = () => ko(new Error('Image illisible'));
      img.src = fr.result;
    };
    fr.onerror = ko; fr.readAsDataURL(file);
  });
}
function dataUrlVersImage(d) {
  const b64 = d.split(',')[1]; const bin = atob(b64); const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return { mime: 'image/jpeg', b64, blob: new Blob([u], { type: 'image/jpeg' }) };
}

/* ---------- érosion (USLE/RUSLE simplifiée) ---------- */
function calculErosion({ r, k, pente, longueur, c, p, surface }) {
  const s = Math.atan(pente / 100);
  const m = pente >= 5 ? 0.5 : pente >= 3.5 ? 0.4 : pente >= 1 ? 0.3 : 0.2;
  const ls = Math.pow(Math.max(longueur, 1) / 22.13, m) * (65.41 * Math.sin(s) ** 2 + 4.56 * Math.sin(s) + 0.065);
  const a = r * k * ls * c * p; // t/ha/an
  const classe = a < 1 ? { n: 1, t: 'Très faible' } : a < 5 ? { n: 1, t: 'Faible' } : a < 10 ? { n: 2, t: 'Modérée' } : a < 20 ? { n: 3, t: 'Forte' } : { n: 4, t: 'Très forte' };
  return { a, ls, classe, tonnes: a * (surface || 0) / 10000 };
}

/* ---------- mises à jour ---------- */
function compareVersion(a, b) { const x = a.replace(/^v/i, '').split('.').map(Number), y = b.replace(/^v/i, '').split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; }
async function verifierMaj(silencieux) {
  try {
    const j = await P.json(`https://api.github.com/repos/${DEPOT}/releases/latest`, { headers: { accept: 'application/vnd.github+json' } });
    if (j.tag_name && compareVersion(j.tag_name, VERSION) > 0) return { nouvelle: j.tag_name, url: j.html_url, notes: j.body || '' };
    if (!silencieux) toast('Vous avez la dernière version (' + VERSION + ').', 'ok');
  } catch (e) { if (!silencieux) toast('Vérification impossible : ' + e.message, 'warn'); }
  return null;
}

/* ---------- CSV ---------- */
function csv(lignes) { return '﻿' + lignes.map(l => l.map(v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';')).join('\r\n'); }
