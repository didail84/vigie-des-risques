// La Vigie des Risques — moteur du quiz v1.1 : niveaux, thèmes, ma maison, défi famille, badges
'use strict';
const QZ = window.VIGIE_QUIZ, NIVX = window.VIGIE_NIVEAUX, THEMES = window.VIGIE_QUIZ_THEMES;
const QCFG = { theme: 'tout', niveau: null, nb: 10, defiNb: 5, defiTheme: 'tout', defi: {} };
const melange = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const prepQ = x => { const o = melange(x.rep.map((t, k) => ({ t, k }))); return { ...x, rep: o.map(v => v.t), b: o.findIndex(v => v.k === 0) }; };
const niveauDe = p => (p && p.niveau) || (p && p.enfant ? 'm' : 'a');
const profil = id => S.profils.find(p => p.id === id) || S.profils[0];
const themeNom = id => { const t = THEMES.find(x => x[0] === id); return t ? t[1] + ' ' + t[2] : id; };
const VOISINS = { p: ['m'], m: ['p', 'a'], a: ['m'] };

function tirer(theme, niv, n, exclus) {
  if (theme === 'maison') return melange(questionsMaison(niv)).slice(0, n);
  const ok = x => (theme === 'tout' || x.ris === theme) && !exclus.has(x.id);
  let pool = melange(QZ.filter(x => ok(x) && x.niv === niv));
  for (const v of VOISINS[niv]) if (pool.length < n) pool = pool.concat(melange(QZ.filter(x => ok(x) && x.niv === v)));
  return pool.slice(0, n).map(prepQ);
}

/* ---------- questions « ma maison », fabriquées à partir des données ---------- */
function questionsMaison(niv) {
  const l = S.lieux.find(x => x.type === 'maison') || S.lieux[0];
  if (!l) return [];
  const f = l.fiche, nom = l.type === 'maison' ? 'notre maison' : '« ' + l.nom + ' »', com = (f && f.commune) || 'la commune';
  const L = [];
  const add = (id, img, q, bonne, faux, e) => { const fx = [...new Set(faux.filter(x => x && norm(x) !== norm(bonne)))].slice(0, niv === 'p' ? 2 : 3); if (fx.length >= 2) L.push(prepQ({ id: 'maison-' + id, ris: 'maison', niv, img, q, rep: [bonne, ...fx], e })); };
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  const contient = (liste, mot) => liste.some(x => norm(x).includes(norm(mot)));
  if (f) {
    if (f.seisme && f.seisme.code) { const z = String(f.seisme.code); add('sismique', '🫨', `Dans quelle zone sismique se trouve ${nom} ?`, 'Zone ' + z, melange(['1', '2', '3', '4', '5'].filter(x => x !== z)).map(x => 'Zone ' + x), `Géorisques classe ${com} en zone ${f.seisme.zone}.`); }
    if (f.argile && f.argile.exposition) add('argile', '🧱', `Quelle est l’exposition aux argiles à l’emplacement de ${nom} ?`, f.argile.exposition, melange(['Exposition forte', 'Exposition moyenne', 'Exposition faible', 'Exposition a priori nulle']), 'Donnée du BRGM, consultable sur Géorisques.');
    const leurres = ['Avalanche', 'Submersion marine', 'Éruption volcanique', 'Cyclone', 'Feu de forêt', 'Inondation', 'Séisme', 'Mouvement de terrain', 'Radon', 'Remontée de nappe', 'Rupture de barrage'];
    const absents = melange(leurres.filter(x => !contient(f.risques, x.split(' ')[0])));
    const presents = melange(f.risques);
    if (presents.length && absents.length >= 3) add('present', '📍', `Lequel de ces risques est recensé pour ${com} ?`, presents[0], absents, `Les risques recensés pour ${com} : ${f.risques.join(', ')}.`);
    if (presents.length >= 3 && absents.length) add('absent', '🔎', `Lequel de ces risques n’est PAS recensé pour ${com} ?`, absents[0], presents, `Les risques recensés pour ${com} : ${f.risques.join(', ')}.`);
    const n = f.catnat.length, tr = ['Aucun', '1 à 5', '6 à 15', 'Plus de 15'];
    const bon = n === 0 ? tr[0] : n <= 5 ? tr[1] : n <= 15 ? tr[2] : tr[3];
    add('catnat', '📜', `Combien d’arrêtés de catastrophe naturelle ont été pris pour ${com} ?`, bon, tr, `${n} arrêté(s) CatNat sont enregistrés pour ${com}.`);
    if (n >= 2) {
      const c = {}; f.catnat.forEach(x => c[x.risque] = (c[x.risque] || 0) + 1);
      const tri = Object.entries(c).sort((a, b) => b[1] - a[1]);
      if (!tri[1] || tri[0][1] > tri[1][1]) add('catnat-type', '📊', `Quel type de catastrophe a été le plus souvent reconnu à ${com} ?`, tri[0][0], melange(['Sécheresse', 'Inondations et/ou Coulées de Boue', 'Tempête', 'Mouvements de terrain', 'Séisme', 'Chocs mécaniques liés à l’action des vagues']), `${tri[0][1]} arrêtés « ${tri[0][0]} » sur ${n}.`);
      const an = +frVersIso(f.catnat[0].debut).slice(0, 4);
      if (an) add('catnat-an', '📅', `En quelle année a commencé le dernier événement reconnu en catastrophe naturelle à ${com} ?`, String(an), melange([an - 3, an - 7, an + 2, an - 12].map(String)), `Il s’agit de : ${f.catnat[0].risque} (début le ${f.catnat[0].debut}).`);
    }
  }
  const st = l.crues && l.crues.stations.find(s => s.riviere);
  if (st) add('riviere', '🏞️', `Quelle rivière est surveillée le plus près de ${nom} ?`, st.riviere, melange(['La Seine', 'La Loire', 'Le Rhône', 'La Garonne', 'La Durance', 'Le Calavon', 'L’Ouvèze', 'La Sorgue', 'Le Gard', 'L’Aude']), `Station « ${st.nom} », à ${fmtNb(st.dist)} km.`);
  if (l.meteo) {
    const p = l.meteo.cumul.p72, tr = ['Moins de 5 mm', '5 à 20 mm', '20 à 50 mm', 'Plus de 50 mm'];
    add('pluie', '🌧️', `Lors de la dernière actualisation, combien de pluie était tombée en 72 h à ${nom} ?`, p < 5 ? tr[0] : p < 20 ? tr[1] : p < 50 ? tr[2] : tr[3], tr, `${fmtNb(p)} mm le ${fmtDH(l.meteo.date)} (Open-Meteo).`);
    const fe = l.meteo.feu[0]; if (fe) add('feu', '🔥', `Quel était le danger de feu estimé à ${nom} lors de la dernière actualisation ?`, NIV[fe.niveau], NIV.slice(1), 'Indice maison (estimation) calculé avec la chaleur, l’air sec, le vent et les jours sans pluie.');
  }
  const pl = S.famille.plan, autres = ['Au supermarché', 'Dans la voiture', 'Au bord de la rivière', 'À la cave'];
  if (pl.rassemblementProche) add('rass', '🚩', 'Où est notre point de rassemblement proche ?', pl.rassemblementProche, melange([pl.rassemblementLoin, ...autres]), 'C’est écrit dans notre plan familial de mise en sûreté.');
  if (pl.refuge) add('refuge', '🛏️', 'Quelle est la pièce refuge de la maison ?', pl.refuge, melange(['La cave', 'Le garage', 'Le jardin', 'La véranda']), 'C’est écrit dans notre plan familial de mise en sûreté.');
  if (pl.coupureGaz) add('gaz', '🔥', 'Où coupe-t-on le gaz à la maison ?', pl.coupureGaz, melange([pl.coupureEau, pl.coupureElec, 'Dans la boîte aux lettres', 'Sur le toit']), 'C’est écrit dans notre plan familial de mise en sûreté.');
  return L;
}

/* ---------- badges ---------- */
const BADGES = [
  ['premier', '🎉', 'Premier quiz', 'Jouer un premier quiz', (h) => h.length >= 1],
  ['assidu', '📚', 'Assidu', 'Jouer 5 quiz', h => h.length >= 5],
  ['marathon', '🏃', 'Marathonien', 'Jouer 20 quiz', h => h.length >= 20],
  ['parfait', '🏆', 'Sans faute', 'Toutes les réponses justes (5 questions ou plus)', (h, r) => r.total >= 5 && r.score === r.total],
  ['serie5', '🔥', 'Série de 5', '5 bonnes réponses d’affilée', (h, r) => r.serieMax >= 5],
  ['serie10', '⚡', 'Série de 10', '10 bonnes réponses d’affilée', (h, r) => r.serieMax >= 10],
  ['petit', '🧸', 'Petit sauveteur', 'Réussir un quiz Petit (60 % ou plus)', (h, r) => r.niveau === 'p' && r.total >= 3 && r.score / r.total >= 0.6],
  ['pro', '🎓', 'Pro de la prévention', '80 % à un quiz Adulte (5 questions ou plus)', (h, r) => r.niveau === 'a' && r.total >= 5 && r.score / r.total >= 0.8],
  ['maison', '🏠', 'Je connais ma maison', '80 % au quiz Ma maison', (h, r) => r.theme === 'maison' && r.total >= 3 && r.score / r.total >= 0.8],
  ['champion', '👑', 'Champion de la famille', 'Gagner un défi famille', null],
  ...THEMES.filter(t => !['tout', 'maison'].includes(t[0])).map(([id, ic, nom]) => ['expert-' + id, ic, 'Expert ' + nom.toLowerCase(), `80 % au quiz « ${nom} » (5 questions ou plus)`, (h, r) => r.theme === id && r.total >= 5 && r.score / r.total >= 0.8]),
  ['tour', '🌍', 'Tour des risques', 'Devenir expert de 5 thèmes', null]
];
function donnerBadge(pid, id, nouveaux) {
  const b = (S.quiz.badges ||= {})[pid] ||= {};
  if (!b[id]) { b[id] = new Date().toISOString(); nouveaux.push(id); }
}
function verifierBadges(pid, r) {
  const h = S.quiz.scores[pid] || [], nv = [];
  BADGES.forEach(([id, , , , test]) => { if (test && test(h, r)) donnerBadge(pid, id, nv); });
  const mes = (S.quiz.badges || {})[pid] || {};
  if (Object.keys(mes).filter(k => k.startsWith('expert-')).length >= 5) donnerBadge(pid, 'tour', nv);
  return nv;
}
const badgeInfo = id => BADGES.find(b => b[0] === id);
function grilleBadges(pid, compact) {
  const mes = (S.quiz.badges || {})[pid] || {};
  return `<div class="badges ${compact ? 'compact' : ''}">${BADGES.map(([id, ic, nom, desc]) => `<div class="badge-q ${mes[id] ? 'gagne' : ''}" title="${esc(desc)}"><span>${ic}</span><b>${esc(nom)}</b>${compact ? '' : `<small>${mes[id] ? 'Obtenu le ' + fmtDate(mes[id]) : esc(desc)}</small>`}</div>`).join('')}</div>`;
}

/* ---------- déroulement ---------- */
function demarrerQuiz({ mode, joueurs, theme, nb }) {
  const ex = new Set();
  const listes = joueurs.map(j => {
    const l = tirer(theme, j.niv, nb, theme === 'maison' ? new Set() : ex);
    l.forEach(x => ex.add(x.id));
    return l.map(x => ({ ...x, pid: j.pid }));
  });
  const q = [];
  for (let r = 0; r < nb; r++) listes.forEach(l => { if (l[r]) q.push(l[r]); });
  if (!q.length) { toast(theme === 'maison' ? 'Ajoutez d’abord la maison et actualisez ses données (et remplissez le plan familial) pour jouer à « Ma maison ».' : 'Pas de question pour ce choix.', 'warn'); return false; }
  QUIZ = { mode, theme, cfg: { mode, joueurs, theme, nb }, joueurs: joueurs.map(j => ({ ...j, score: 0, total: q.filter(x => x.pid === j.pid).length, serie: 0, serieMax: 0 })), q, i: 0, rep: null, fini: false };
  return true;
}
function joueurQ(x) { return QUIZ.joueurs.find(j => j.pid === x.pid); }
function terminerQuiz() {
  QUIZ.fini = true; QUIZ.nouveaux = {};
  const date = new Date().toISOString();
  QUIZ.joueurs.forEach(j => {
    const r = { date, score: j.score, total: j.total, niveau: j.niv, theme: QUIZ.theme, mode: QUIZ.mode, serieMax: j.serieMax };
    (S.quiz.scores[j.pid] ||= []).push(r);
    QUIZ.nouveaux[j.pid] = verifierBadges(j.pid, r);
  });
  if (QUIZ.mode === 'defi') {
    const best = Math.max(...QUIZ.joueurs.map(j => j.total ? j.score / j.total : 0));
    QUIZ.gagnants = QUIZ.joueurs.filter(j => j.total && j.score / j.total === best && best > 0).map(j => j.pid);
    QUIZ.gagnants.forEach(pid => { const nv = []; donnerBadge(pid, 'champion', nv); QUIZ.nouveaux[pid].push(...nv); });
    (S.quiz.defis ||= []).push({ date, theme: QUIZ.theme, joueurs: QUIZ.joueurs.map(j => ({ pid: j.pid, score: j.score, total: j.total, niv: j.niv })), gagnants: QUIZ.gagnants });
  }
  sauver();
}

/* ---------- affichage ---------- */
function quizHTML(simple) {
  if (!QUIZ) return simple ? quizAccueilSimple() : quizConfig();
  if (QUIZ.fini) return quizFin(simple);
  const x = QUIZ.q[QUIZ.i], j = joueurQ(x), p = profil(x.pid), grand = simple || x.niv === 'p';
  const defi = QUIZ.mode === 'defi';
  return `<div class="quiz-zone ${defi ? 'avec-scores' : ''}"><section class="carte-bloc quiz ${grand ? 'quiz-simple' : ''}">
    ${defi ? `<div class="tour-de">C’est au tour de <span>${esc(p.avatar)}</span> <b>${esc(p.nom)}</b> <small>${NIVX[j.niv][0]} ${NIVX[j.niv][1]}</small></div>` : ''}
    <div class="barre-prog"><span style="width:${Math.round(QUIZ.i / QUIZ.q.length * 100)}%"></span></div>
    <p class="muted petit">Question ${QUIZ.i + 1} / ${QUIZ.q.length} · ${themeNom(QUIZ.theme)}${defi ? '' : ` · ${NIVX[j.niv][1]} · score ${j.score}`}${j.serie >= 3 ? ` · 🔥 série de ${j.serie}` : ''}</p>
    ${x.img ? `<div class="q-img">${x.img}</div>` : ''}
    <h2>${esc(x.q)}</h2>
    <div class="reponses ${x.rep.length === 3 ? 'trois' : ''}">${x.rep.map((r, k) => `<button class="${QUIZ.rep == null ? '' : k === x.b ? 'bonne' : k === QUIZ.rep ? 'fausse' : ''}" data-a="quizRep" data-k="${k}" ${QUIZ.rep != null ? 'disabled' : ''}><i>${'ABCD'[k]}</i>${esc(r)}</button>`).join('')}</div>
    ${QUIZ.rep != null ? `<p class="explic">${QUIZ.rep === x.b ? '✅ Bravo !' : '❌ Pas tout à fait. La bonne réponse : <b>' + esc(x.rep[x.b]) + '</b>.'} ${esc(x.e)}</p><button class="btn prim gros" data-a="quizSuivant">${QUIZ.i + 1 < QUIZ.q.length ? 'Suivant ➡️' : 'Voir le résultat 🏁'}</button>` : ''}
    <div class="actions"><button class="btn mini" data-a="quizStop">Arrêter</button></div></section>
    ${defi ? `<aside class="carte-bloc scores-defi"><h3>Scores</h3>${[...QUIZ.joueurs].sort((a, b) => b.score - a.score).map(k => { const pp = profil(k.pid); return `<div class="ligne-score ${k.pid === x.pid ? 'actif' : ''}"><span class="av-s">${esc(pp.avatar)}</span><b>${esc(pp.nom)}</b><span class="pts">${k.score}</span></div>`; }).join('')}</aside>` : ''}</div>`;
}
function quizConfig() {
  const p = profil(S.profilActif), niv = QCFG.niveau || niveauDe(p);
  const h = (S.quiz.scores[p.id] || []).slice(-6).reverse();
  const mes = (S.quiz.badges || {})[p.id] || {};
  const compte = n => QZ.filter(x => x.niv === n).length;
  S.profils.forEach(pp => { QCFG.defi[pp.id] ||= { on: true, niv: niveauDe(pp) }; });
  const defis = (S.quiz.defis || []).slice(-4).reverse();
  return `<div class="deux"><section class="carte-bloc"><h2>🎯 Jouer</h2><div class="formu">
      <label>Joueur<select data-a="qcfg" data-k="joueur">${S.profils.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(x.avatar)} ${esc(x.nom)}</option>`).join('')}</select></label>
      <label>Niveau<select data-a="qcfg" data-k="niveau">${Object.entries(NIVX).map(([k, v]) => `<option value="${k}" ${k === niv ? 'selected' : ''}>${v[0]} ${v[1]}</option>`).join('')}</select></label>
      <label>Nombre de questions<select data-a="qcfg" data-k="nb">${[5, 10, 15, 20].map(n => `<option ${n === QCFG.nb ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <h3>Thème</h3><div class="themes">${THEMES.map(([id, ic, nom]) => `<button class="${QCFG.theme === id ? 'actif' : ''}" data-a="qTheme" data-v="${id}"><span>${ic}</span>${esc(nom)}${mes['expert-' + id] ? ' ✔' : ''}</button>`).join('')}</div>
    <div class="actions"><button class="btn prim gros" data-a="quizGo">C’est parti !</button></div></section>
  <section class="carte-bloc"><h2>👨‍👩‍👦‍👦 Défi famille</h2><p class="muted petit">Chacun répond à son tour, à son niveau. Le meilleur pourcentage gagne la couronne 👑.</p>
    ${S.profils.map(x => { const d = QCFG.defi[x.id]; return `<div class="ligne joueur-defi"><label><input type="checkbox" data-a="defiJoueur" data-id="${x.id}" ${d.on ? 'checked' : ''}> <span class="av-s">${esc(x.avatar)}</span> ${esc(x.nom)}</label>
      <select data-a="defiNiveau" data-id="${x.id}">${Object.entries(NIVX).map(([k, v]) => `<option value="${k}" ${k === d.niv ? 'selected' : ''}>${v[0]} ${v[1]}</option>`).join('')}</select></div>`; }).join('')}
    <div class="formu"><label>Questions par joueur<select data-a="defiCfg" data-k="defiNb">${[3, 5, 8, 10].map(n => `<option ${n === QCFG.defiNb ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Thème<select data-a="defiCfg" data-k="defiTheme">${THEMES.map(([id, ic, nom]) => `<option value="${id}" ${id === QCFG.defiTheme ? 'selected' : ''}>${ic} ${esc(nom)}</option>`).join('')}</select></label></div>
    <div class="actions"><button class="btn prim" data-a="defiGo">🏁 Lancer le défi</button></div>
    ${defis.length ? `<h3>Derniers défis</h3><ul class="liste petit">${defis.map(d => `<li>${fmtDate(d.date)} — ${d.joueurs.map(j => `${esc(profil(j.pid).avatar)} ${j.score}/${j.total}`).join(' · ')} ${d.gagnants.length ? '👑 ' + d.gagnants.map(g => esc(profil(g).nom)).join(', ') : ''}</li>`).join('')}</ul>` : ''}</section></div>
  <section class="carte-bloc"><h2>🏅 Badges de ${esc(p.avatar)} ${esc(p.nom)} <small class="muted">${Object.keys(mes).length} / ${BADGES.length}</small></h2>${grilleBadges(p.id)}
    ${h.length ? `<h3>Derniers scores</h3><table class="tab"><tbody>${h.map(s => `<tr><td>${fmtDate(s.date)}</td><td>${themeNom(s.theme)}</td><td>${NIVX[s.niveau] ? NIVX[s.niveau][1] : ''}</td><td>${s.mode === 'defi' ? 'défi' : 'seul'}</td><td><b>${s.score}/${s.total}</b></td></tr>`).join('')}</tbody></table>` : ''}
    <p class="muted petit">${QZ.length} questions : ${compte('p')} niveau Petit, ${compte('m')} niveau Moyen, ${compte('a')} niveau Adulte, plus les questions « Ma maison » créées à partir de vos données.</p></section>`;
}
function quizAccueilSimple() {
  const p = profil(S.profilActif), mes = (S.quiz.badges || {})[p.id] || {};
  return `<section class="carte-bloc centre quiz-simple"><div class="q-img">🏆</div><h2>Le quiz de ${esc(p.avatar)} ${esc(p.nom)}</h2>
    <div class="actions centre-flex"><button class="btn prim gros" data-a="quizSimple">▶️ Jouer</button><button class="btn gros" data-a="defiSimple">👨‍👩‍👦‍👦 Défi famille</button></div>
    <h3>Mes badges : ${Object.keys(mes).length}</h3>${grilleBadges(p.id, true)}</section>`;
}
function quizFin(simple) {
  const defi = QUIZ.mode === 'defi';
  const nvHTML = pid => (QUIZ.nouveaux[pid] || []).map(id => { const b = badgeInfo(id); return `<div class="nouveau-badge"><span>${b[1]}</span><div><small>Nouveau badge !</small><b>${esc(b[2])}</b></div></div>`; }).join('');
  if (!defi) {
    const j = QUIZ.joueurs[0], p = profil(j.pid), r = j.total ? j.score / j.total : 0;
    return `<section class="carte-bloc centre quiz ${simple ? 'quiz-simple' : ''}"><h2>${r === 1 ? 'Parfait' : 'Bravo'} ${esc(p.nom)} !</h2><p class="gros-score">${j.score} / ${j.total}</p>
      <p class="grand-centre">${r === 1 ? '🏆 Sans aucune faute !' : r >= 0.8 ? '🌟 Champion de la prévention !' : r >= 0.5 ? '👍 Bien joué !' : '💪 On recommence pour progresser ?'}${j.serieMax >= 3 ? ` · meilleure série : ${j.serieMax} 🔥` : ''}</p>
      <div class="nouveaux">${nvHTML(j.pid)}</div>
      <div class="actions centre-flex"><button class="btn prim gros" data-a="quizRejouer">🔁 Rejouer</button><button class="btn gros" data-a="${simple ? 'simpleRetour' : 'quizStop'}">${simple ? '⬅️ Retour' : 'Changer de quiz'}</button></div></section>`;
  }
  const tri = [...QUIZ.joueurs].sort((a, b) => (b.total ? b.score / b.total : 0) - (a.total ? a.score / a.total : 0) || b.score - a.score);
  const med = ['🥇', '🥈', '🥉'];
  return `<section class="carte-bloc centre quiz ${simple ? 'quiz-simple' : ''}"><h2>🏁 Résultat du défi famille</h2>
    <div class="podium">${tri.map((j, k) => { const p = profil(j.pid), g = QUIZ.gagnants.includes(j.pid); return `<div class="place ${g ? 'gagnant' : ''}"><span class="med">${g ? '👑' : med[k] || '🎖️'}</span><span class="av-g">${esc(p.avatar)}</span><b>${esc(p.nom)}</b><span class="pts">${j.score} / ${j.total}</span>${nvHTML(j.pid)}</div>`; }).join('')}</div>
    <div class="actions centre-flex"><button class="btn prim gros" data-a="quizRejouer">🔁 Revanche</button><button class="btn gros" data-a="${simple ? 'simpleRetour' : 'quizStop'}">${simple ? '⬅️ Retour' : 'Terminer'}</button></div></section>`;
}

/* ---------- actions ---------- */
['qcfg', 'defiJoueur', 'defiNiveau', 'defiCfg'].forEach(a => CHANGE_A.add(a));
Object.assign(A, {
  qcfg: el => { const k = el.dataset.k; if (k === 'joueur') { S.profilActif = el.value; QCFG.niveau = null; sauver(); } else QCFG[k] = k === 'nb' ? +el.value : el.value; rendre(); },
  qTheme: el => { QCFG.theme = el.dataset.v; rendre(); },
  quizGo: () => { const p = profil(S.profilActif); if (demarrerQuiz({ mode: 'solo', joueurs: [{ pid: p.id, niv: QCFG.niveau || niveauDe(p) }], theme: QCFG.theme, nb: QCFG.nb })) rendre(); },
  defiJoueur: el => { QCFG.defi[el.dataset.id].on = el.checked; },
  defiNiveau: el => { QCFG.defi[el.dataset.id].niv = el.value; },
  defiCfg: el => { QCFG[el.dataset.k] = el.dataset.k === 'defiNb' ? +el.value : el.value; },
  defiGo: () => {
    const js = S.profils.filter(p => QCFG.defi[p.id] && QCFG.defi[p.id].on).map(p => ({ pid: p.id, niv: QCFG.defi[p.id].niv }));
    if (js.length < 2) return toast('Cochez au moins deux joueurs.', 'warn');
    if (demarrerQuiz({ mode: 'defi', joueurs: js, theme: QCFG.defiTheme, nb: QCFG.defiNb })) rendre();
  },
  quizRep: el => {
    if (QUIZ.rep != null) return;
    const k = +el.dataset.k, x = QUIZ.q[QUIZ.i], j = joueurQ(x); QUIZ.rep = k;
    if (k === x.b) { j.score++; j.serie++; j.serieMax = Math.max(j.serieMax, j.serie); } else j.serie = 0;
    rendre();
  },
  quizSuivant: () => { QUIZ.i++; QUIZ.rep = null; if (QUIZ.i >= QUIZ.q.length) terminerQuiz(); rendre(); $('#vue').scrollTop = 0; },
  quizStop: () => { QUIZ = null; rendre(); },
  quizRejouer: () => { if (demarrerQuiz(QUIZ.cfg)) rendre(); },
  quizSimple: () => { const p = profil(S.profilActif); VUE = 'apprendre'; if (!demarrerQuiz({ mode: 'solo', joueurs: [{ pid: p.id, niv: niveauDe(p) }], theme: 'tout', nb: niveauDe(p) === 'p' ? 8 : 10 })) QUIZ = null; rendre(); },
  defiSimple: () => { VUE = 'apprendre'; if (!demarrerQuiz({ mode: 'defi', joueurs: S.profils.map(p => ({ pid: p.id, niv: niveauDe(p) })), theme: 'tout', nb: 3 })) QUIZ = null; rendre(); },
  simpleQuizAccueil: () => { VUE = 'apprendre'; QUIZ = null; rendre(); }
});
