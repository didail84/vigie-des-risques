/* Banc d'essai des calculs de La Vigie des Risques — « node tests/banc-calculs.js ».
   Les fonctions sont prises telles quelles dans app/core.js (aucune copie), sans charger l'interface.
   A : valeurs de référence calculées à la main (USLE de Wischmeier et Smith, grilles du logiciel) ;
   B : double calcul ; C : cohérence. Un seul cas faux = code de sortie 1. VIGIE_FAUX=1 fausse un cas exprès. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'app', 'core.js'), 'utf8');
function extraire(nom) {
  const i = src.indexOf('function ' + nom + '(');
  if (i < 0) throw new Error('fonction introuvable : ' + nom);
  let j = src.indexOf('{', src.indexOf(')', i)), n = 0;
  for (; j < src.length; j++) { if (src[j] === '{') n++; else if (src[j] === '}' && --n === 0) break; }
  return src.slice(i, j + 1);
}
function ligne(debut) { const i = src.indexOf(debut); if (i < 0) throw new Error('introuvable : ' + debut); return src.slice(i, src.indexOf('\n', i)); }
const code = [ligne('const r1 ='), ligne('const fmtNb ='), ligne('const isoJour ='), ligne('const SEUILS_DEFAUT ='), ligne('const r2 ='), ligne('const NIV ='),
  ...['distKm', 'friseHoraire', 'prochainGo', 'indiceFeu', 'verdictTerrassement', 'tendanceCrue', 'seismeProche', 'calculErosion', 'compareVersion'].map(extraire)].join('\n');
const ctx = {console}; vm.createContext(ctx);
vm.runInContext(`var S = {reglages: {seuils: Object.assign({}, SEUILS_DEFAUT_X), rayon: 150}, cache: {seismes: null}};\n`.replace('SEUILS_DEFAUT_X', '{o72: 20, r72: 40, o24: 10, r24: 25}') + code +
  '\nthis.F = {distKm, friseHoraire, prochainGo, indiceFeu, verdictTerrassement, tendanceCrue, seismeProche, calculErosion, compareVersion, isoJour, SEUILS_DEFAUT, NIV, S: () => S};', ctx);
const F = ctx.F, FAUX = process.env.VIGIE_FAUX === '1';
let ok = 0, ko = 0; const echecs = [];
function cas(g, nom, obtenu, attendu, tol) {
  const bon = typeof attendu === 'number' ? Math.abs(obtenu - attendu) <= (tol ?? 1e-9) : JSON.stringify(obtenu) === JSON.stringify(attendu);
  if (bon) ok++; else { ko++; echecs.push(`${g} ${nom}`); }
  console.log(`  ${bon ? '✔' : '✘'} ${g} ${nom}${bon ? '' : ` — obtenu ${JSON.stringify(obtenu)}, attendu ${JSON.stringify(attendu)}`}`);
}
const RAD = Math.PI / 180;

console.log('A. Érosion des sols (USLE, Wischmeier et Smith 1978)');
/* Parcelle de référence de l'USLE : 22,13 m de long, pente 9 % → LS = 1 (par construction de la formule) */
const ref = F.calculErosion({r: 100, k: 0.03, pente: 9, longueur: 22.13, c: 1, p: 1, surface: 10000});
cas('A1', 'Parcelle de référence 22,13 m à 9 % : LS = 1,00', ref.ls, 1, 0.005);
cas('A2', 'Sol nu : A = R × K × LS = 100 × 0,03 × 1 = 3 t/ha/an', ref.a, FAUX ? 4 : 3, 0.02);
cas('A3', '1 ha de sol nu : 3 tonnes de terre perdues par an', ref.tonnes, 3, 0.02);
/* Pente 20 %, 50 m : θ = 11,31°, sin θ = 0,1961 ; m = 0,5 ; L = (50/22,13)^0,5 = 1,503 ;
   S = 65,41 × 0,03846 + 4,56 × 0,1961 + 0,065 = 3,475 → LS = 5,22 */
const p20 = F.calculErosion({r: 80, k: 0.04, pente: 20, longueur: 50, c: 0.2, p: 1, surface: 5000});
cas('A4', 'Talus 20 % sur 50 m : LS ≈ 5,22', p20.ls, 5.22, 0.01);
cas('A5', 'R 80, K 0,04, C 0,2 (prairie dégradée) : A ≈ 3,34 t/ha/an', p20.a, 80 * 0.04 * 5.22 * 0.2, 0.02);
/* exposants m de l'USLE : 0,2 sous 1 % ; 0,3 de 1 à 3,5 % ; 0,4 de 3,5 à 5 % ; 0,5 au-delà */
const m = (pente) => { const e = F.calculErosion({r: 1, k: 1, pente, longueur: 44.26, c: 1, p: 1}); const s = Math.atan(pente / 100); return Math.log(e.ls / (65.41 * Math.sin(s) ** 2 + 4.56 * Math.sin(s) + 0.065)) / Math.log(2); };
cas('A6', 'Exposant de longueur m : 0,2 / 0,3 / 0,4 / 0,5', [0.5, 2, 4, 8].map((p) => +m(p).toFixed(3)), [0.2, 0.3, 0.4, 0.5]);
cas('A7', 'Classes : 0,5 très faible · 3 faible · 7 modérée · 15 forte · 30 très forte', [0.5, 3, 7, 15, 30].map((a) => F.calculErosion({r: a, k: 1, pente: 9, longueur: 22.13, c: 1, p: 1}).classe.t), ['Très faible', 'Faible', 'Modérée', 'Forte', 'Très forte']);

console.log('\nB. Double calcul');
/* LS refait avec la formule d'origine en pieds (λ/72,6)^m — 22,13 m = 72,6 pieds */
[[2, 30], [6, 80], [12, 40], [35, 15]].forEach(([pente, L]) => {
  const s = Math.atan(pente / 100), mm = pente >= 5 ? 0.5 : pente >= 3.5 ? 0.4 : pente >= 1 ? 0.3 : 0.2;
  const ls = Math.pow((L / 0.3048) / 72.6, mm) * (65.41 * Math.sin(s) ** 2 + 4.56 * Math.sin(s) + 0.065);
  cas('B1', `LS pente ${pente} %, ${L} m (formule en pieds) = ${ls.toFixed(3)}`, F.calculErosion({r: 1, k: 1, pente, longueur: L, c: 1, p: 1}).ls, ls, 0.002);
});
const loiCos = (a, b, c, d) => 6371 * Math.acos(Math.sin(a * RAD) * Math.sin(c * RAD) + Math.cos(a * RAD) * Math.cos(c * RAD) * Math.cos((d - b) * RAD));
cas('B2', 'Distance Apt → Avignon (autre formule)', F.distKm(43.8764, 5.3983, 43.9493, 4.8055), loiCos(43.8764, 5.3983, 43.9493, 4.8055), 1e-6);
cas('B3', '1° de latitude = 111,19 km', F.distKm(44, 5, 45, 5), 2 * Math.PI * 6371 / 360, 1e-6);

console.log('\nC. Indice feux de forêt (grille du logiciel, 4 critères notés de 0 à 4)');
/* 32 °C → 3 ; humidité 25 % → 4 − 1 = 3 ; rafales 45 km/h → 2 ; 10 jours secs → 2 ; total 10 → niveau 3 « Élevé » */
const f1 = F.indiceFeu({tmax: 32, hr: 25, rafales: 45, pluie: 0}, 10);
cas('C1', '32 °C, 25 % d’humidité, rafales 45, 10 jours secs : score 10, « Élevé »', [f1.score, F.NIV[f1.niveau]], [10, 'Élevé']);
cas('C2', 'Même journée avec 6 mm de pluie : score 7, « Modéré »', [F.indiceFeu({tmax: 32, hr: 25, rafales: 45, pluie: 6}, 10).score, F.NIV[F.indiceFeu({tmax: 32, hr: 25, rafales: 45, pluie: 6}, 10).niveau]], [7, 'Modéré']);
cas('C3', 'Canicule 38 °C, 15 % d’humidité, mistral 85, 35 jours secs : 16, « Très élevé »', [F.indiceFeu({tmax: 38, hr: 15, rafales: 85, pluie: 0}, 35).score, F.indiceFeu({tmax: 38, hr: 15, rafales: 85, pluie: 0}, 35).niveau], [16, 4]);
cas('C4', 'Journée d’hiver 12 °C, 80 %, calme : score 0, « Faible »', [F.indiceFeu({tmax: 12, hr: 80, rafales: 10, pluie: 0}, 0).score, F.indiceFeu({tmax: 12, hr: 80, rafales: 10, pluie: 0}, 0).niveau], [0, 1]);
cas('C5', 'Pas de score négatif après une grosse pluie', F.indiceFeu({tmax: 10, hr: 90, rafales: 0, pluie: 30}, 0).score, 0);

console.log('\nD. Go / pas go terrassement (seuils par défaut : 72 h 20 / 40 mm, 24 h prévues 10 / 25 mm)');
const auj = F.isoJour(new Date());
const lieu = (cumul, jour) => ({meteo: {cumul: Object.assign({p72: 0, n24: 0}, cumul), daily: [Object.assign({jour: auj, tmin: 5, rafales: 20}, jour || {})]}});
cas('D1', 'Sol sec, rien de prévu : « Go »', F.verdictTerrassement(lieu({})).libelle, 'Go');
cas('D2', '25 mm tombés en 72 h : « Prudence »', F.verdictTerrassement(lieu({p72: 25})).libelle, 'Prudence');
cas('D3', '45 mm tombés en 72 h : « Pas go »', F.verdictTerrassement(lieu({p72: 45})).libelle, 'Pas go');
cas('D4', '12 mm prévus sur 24 h : « Prudence » ; 30 mm : « Pas go »', [F.verdictTerrassement(lieu({n24: 12})).libelle, F.verdictTerrassement(lieu({n24: 30})).libelle], ['Prudence', 'Pas go']);
cas('D5', 'Gel prévu (−2 °C) : « Go avec précautions »', F.verdictTerrassement(lieu({}, {tmin: -2})).libelle, 'Go avec précautions');
cas('D6', 'Rafales 70 km/h (levage) : « Prudence »', F.verdictTerrassement(lieu({}, {rafales: 70})).libelle, 'Prudence');
cas('D7', 'Seuils propres au chantier (orange 72 h à 10 mm) : 15 mm → « Prudence »', F.verdictTerrassement(Object.assign(lieu({p72: 15}), {chantier: {seuils: {o72: 10, r72: 30, o24: 10, r24: 25}}})).libelle, 'Prudence');
cas('D8', 'Exactement 20 mm (seuil orange) : « Prudence »', F.verdictTerrassement(lieu({p72: 20})).libelle, 'Prudence');
/* frise des créneaux de 3 h : go si pas de pluie (< 0,5 mm), sol ressuyé (< 10 mm sur 24 h), pas de rafales ≥ 60, pas de gel */
const h3 = 3 * 3600e3, debut = Math.floor(Date.now() / h3) * h3, H = [];
for (let t = debut - 24 * 3600e3; t < debut + 72 * 3600e3; t += 3600e3) H.push({t, p: 0, temp: 8, raf: 20});
H.filter((x) => x.t >= debut && x.t < debut + 6 * 3600e3).forEach((x) => { x.p = 2; });
const frise = F.friseHoraire(H, {});
cas('D9', 'Pluie les 6 premières heures : 2 créneaux « pas go »', frise.slice(0, 2).map((x) => x.go), [false, false]);
cas('D10', 'Créneau suivant : 12 mm tombés dans les 24 h → toujours pas go (sol détrempé)', frise[2].go, false);
cas('D11', 'Premier créneau go quand les 24 h précédentes repassent sous 10 mm', F.prochainGo({meteo: {frise}}), frise.find((x) => x.go).t);
cas('D12', 'Ce créneau arrive 24 h après le début de la pluie… moins la marge (pluie < 10 mm)', (F.prochainGo({meteo: {frise}}) - debut) / 3600e3 <= 27, true);

console.log('\nE. Crues et séismes');
const cr = (v6) => F.tendanceCrue({crues: {stations: [{nom: 'Pont Julien', riviere: 'Calavon', h: 1.2, v6}]}});
cas('E1', 'Rivière +60 cm en 6 h : niveau 4', cr(0.6).niv, 4);
cas('E2', '+25 cm : niveau 3 ; +8 cm : niveau 2 ; +1 cm : stable', [cr(0.25).niv, cr(0.08).niv, cr(0.01).niv, cr(0.01).texte], [3, 2, 1, 'Calavon stable']);
F.S().cache.seismes = {liste: [
  {t: Date.now() - 864e5, mag: 3.1, lat: 44.1, lon: 5.2, lieu: 'Mont Ventoux'},
  {t: Date.now() - 2 * 864e5, mag: 4.5, lat: 45.9, lon: 6.9, lieu: 'Chamonix'},
  {t: Date.now() - 20 * 864e5, mag: 5.0, lat: 44.0, lon: 5.3, lieu: 'ancien'}]};
const sp = F.seismeProche({lat: 43.8764, lon: 5.3983});
cas('E3', 'Séisme récent le plus fort à moins de 150 km d’Apt : Mont Ventoux (Chamonix trop loin, l’autre trop ancien)', sp && sp.lieu, 'Mont Ventoux');
cas('E4', 'Distance du séisme calculée (≈ 29 km)', sp && +sp.d.toFixed(0), Math.round(loiCos(43.8764, 5.3983, 44.1, 5.2)));

console.log('\nF. Cohérence');
cas('F1', 'Pente plus forte : plus d’érosion', F.calculErosion({r: 80, k: 0.03, pente: 30, longueur: 40, c: 1, p: 1}).a > F.calculErosion({r: 80, k: 0.03, pente: 10, longueur: 40, c: 1, p: 1}).a, true);
cas('F2', 'Couvert végétal (C 0,05) : 20 fois moins d’érosion que le sol nu', F.calculErosion({r: 80, k: 0.03, pente: 10, longueur: 40, c: 0.05, p: 1}).a * 20, F.calculErosion({r: 80, k: 0.03, pente: 10, longueur: 40, c: 1, p: 1}).a, 1e-9);
cas('F3', 'Versions : V2.1.0 plus récente que 2.0.0, v2.1.0 = 2.1.0', [F.compareVersion('V2.1.0', '2.0.0') > 0, F.compareVersion('v2.1.0', '2.1.0')], [true, 0]);

const res = {logiciel: 'La Vigie des Risques', date: new Date().toISOString(), ok: ko === 0, justes: ok, faux: ko, echecs};
fs.writeFileSync(path.join(__dirname, '..', 'controle-calculs.json'), JSON.stringify(res, null, 1));
console.log(`\n${ko ? '❌' : '✅'} Banc des calculs de La Vigie des Risques : ${ok} cas justes, ${ko} faux`);
process.exit(ko ? 1 : 0);
