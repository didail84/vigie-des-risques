// La Vigie des Risques — rubrique Bibliothèque (v1.2)
'use strict';
const LIV = window.VIGIE_LIVRES, LIVT = window.VIGIE_LIVRES_THEMES;
const LIVF = { theme: 'tous', public: 'tous', statut: 'tous', gratuit: false };
const LIV_COUL = { general: '#2f6f73', inondation: '#2f6fb3', erosion: '#9a6a3a', argile: '#b5833f', feu: '#d2552b', seisme: '#7a4fa0', volcan: '#b23a3a', avalanche: '#5b8db8', submersion: '#2b8a8a', famille: '#2e7d4f', enfant: '#c4672b' };
const LIV_PUB = { pro: ['🛠️', 'Technique / chantier'], gp: ['👤', 'Grand public'], enfant: ['🧒', 'Enfants'] };
const LIV_STATUTS = [['', '—'], ['acheter', '🛒 À me procurer'], ['ai', '📗 Je l’ai'], ['cours', '📖 En cours'], ['lu', '✅ Lu']];
const livTheme = id => LIVT.find(t => t[0] === id) || ['', '📚', ''];
const statutDe = id => ((S.livres || {})[id] || {}).statut || '';
const RUB_NOM = Object.fromEntries(VUES.map(v => [v[0], v[2]]));


function couverture(l, grand) {
  const t = livTheme(l.theme);
  return `<div class="couv ${grand ? 'grande' : ''}" style="--c:${l.coul || LIV_COUL[l.theme] || '#777'}"><span>${l.ic || t[1]}</span><b>${esc(l.titre.split(/ [—:(]/)[0])}</b></div>`;
}
function carteLivre(l) {
  const st = statutDe(l.id), pub = LIV_PUB[l.public];
  const texte = (l.titre + ' ' + l.auteurs + ' ' + (l.editeur || '') + ' ' + l.note).toLowerCase();
  return `<article class="livre" data-texte="${esc(texte)}">${couverture(l)}
    <div class="livre-corps"><h3>${esc(l.titre)}</h3>
      <p class="auteurs">${esc(l.auteurs)}</p>
      <p class="muted petit">${[l.editeur, l.annee].filter(Boolean).map(esc).join(' · ')}${l.isbn ? ' · ISBN ' + esc(l.isbn) : ''}</p>
      <div class="chips">${`<span class="chip">${pub[0]} ${pub[1]}${l.age ? ' · ' + esc(l.age) : ''}</span>`}${l.gratuit ? '<span class="chip gratuit">🆓 Gratuit en ligne</span>' : ''}</div>
      <p class="petit">${esc(l.note)}</p>
      <div class="actions"><select data-a="livreStatut" data-id="${l.id}" class="${st ? 'statut-' + st : ''}">${LIV_STATUTS.map(([k, v]) => `<option value="${k}" ${k === st ? 'selected' : ''}>${v}</option>`).join('')}</select>
        ${l.lien ? `<a class="btn mini" href="${esc(l.lien)}" target="_blank" rel="noopener" data-a="lienExt">${l.gratuit ? '📥 Lire / télécharger' : '🔗 Fiche'} ↗</a>` : ''}
        <button class="btn mini" data-a="aller" data-v="${l.rub}">➜ ${esc(RUB_NOM[l.rub] || l.rub)}</button></div></div></article>`;
}
function vue_livres() {
  const L = LIV.filter(l => (LIVF.theme === 'tous' || l.theme === LIVF.theme) && (LIVF.public === 'tous' || l.public === LIVF.public) && (!LIVF.gratuit || l.gratuit)
    && (LIVF.statut === 'tous' || (LIVF.statut === 'liste' ? statutDe(l.id) : statutDe(l.id) === LIVF.statut)));
  const n = k => LIV.filter(l => statutDe(l.id) === k).length;
  return `<header class="titre"><h1>Bibliothèque</h1><div class="actions"><button class="btn" data-a="csvLivres">⬇️ Export CSV</button></div></header>
  <div class="info">${LIV.length} ouvrages et guides de référence vérifiés, classés par thème, dont ${LIV.filter(l => l.gratuit).length} gratuits à lire en ligne. Pour les autres : médiathèque ou librairie, avec le titre et l’auteur. Marquez ceux que vous avez, à vous procurer ou déjà lus.</div>
  <div class="tuiles mini-stats"><div class="tuile"><span>🛒 À me procurer</span><b>${n('acheter')}</b></div><div class="tuile"><span>📗 Je l’ai</span><b>${n('ai')}</b></div><div class="tuile"><span>📖 En cours</span><b>${n('cours')}</b></div><div class="tuile"><span>✅ Lus</span><b>${n('lu')}</b></div></div>
  <div class="actions filtres">
    <select data-a="livFiltre" data-k="theme">${LIVT.map(([id, ic, nom]) => `<option value="${id}" ${LIVF.theme === id ? 'selected' : ''}>${ic} ${esc(nom)} (${id === 'tous' ? LIV.length : LIV.filter(l => l.theme === id).length})</option>`).join('')}</select>
    <select data-a="livFiltre" data-k="public"><option value="tous">Tous les publics</option>${Object.entries(LIV_PUB).map(([k, v]) => `<option value="${k}" ${LIVF.public === k ? 'selected' : ''}>${v[0]} ${v[1]}</option>`).join('')}</select>
    <select data-a="livFiltre" data-k="statut"><option value="tous">Tous les livres</option><option value="liste" ${LIVF.statut === 'liste' ? 'selected' : ''}>Ma liste (marqués)</option>${LIV_STATUTS.slice(1).map(([k, v]) => `<option value="${k}" ${LIVF.statut === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <label class="chip"><input type="checkbox" data-a="livFiltre" data-k="gratuit" ${LIVF.gratuit ? 'checked' : ''}> 🆓 Gratuits seulement</label>
    <input type="search" id="liv-cherche" placeholder="🔎 Chercher un titre, un auteur…"></div>
  <p class="muted petit" id="liv-compte">${L.length} ouvrage(s)</p>
  <div class="grille-livres">${L.map(carteLivre).join('') || vide('Aucun ouvrage avec ces filtres.')}</div>
  <p class="muted petit">Les liens mènent aux pages officielles ou aux versions gratuites publiées par les éditeurs et les organismes publics.</p>`;
}
function plusLoin(themes, titre = 'Pour aller plus loin') {
  const L = LIV.filter(l => themes.includes(l.theme)).sort((a, b) => (b.gratuit ? 1 : 0) - (a.gratuit ? 1 : 0)).slice(0, 4);
  if (!L.length) return '';
  return `<section class="carte-bloc"><h2>📖 ${titre}</h2><ul class="liste-livres">${L.map(l => `<li><b>${esc(l.titre)}</b> — ${esc(l.auteurs)}${l.editeur ? ', ' + esc(l.editeur) : ''}${l.annee ? ' (' + esc(l.annee) + ')' : ''}
    ${l.gratuit && l.lien ? ` <a href="${esc(l.lien)}" target="_blank" rel="noopener" data-a="lienExt">🆓 lire ↗</a>` : ''}</li>`).join('')}</ul>
    <button class="btn mini" data-a="livresTheme" data-v="${themes[0]}">Voir toute la bibliothèque « ${esc(livTheme(themes[0])[2])} »</button></section>`;
}
function vueLivresEnfants() {
  const L = LIV.filter(l => l.public === 'enfant').sort((a, b) => parseInt(a.age) - parseInt(b.age));
  return `<div class="simple-fiche" style="--c:#c4672b"><div class="emoji">📚</div><h1>Des livres pour comprendre la nature</h1>
    <div class="livres-enfants">${L.map(l => `<div class="livre-enfant">${couverture(l, true)}<b>${esc(l.titre)}</b><span class="age">${esc(l.age || '')}</span></div>`).join('')}</div>
    <p class="grand">Demande à un grand de les chercher à la médiathèque !</p>
    <button class="btn prim gros" data-a="simpleRetour">⬅️ Retour</button></div>`;
}

/* ---------- branchements dans les autres rubriques ---------- */
const _vErosion = vue_erosion, _vFeu = vue_feu, _vSeismes = vue_seismes, _vPluie = vue_pluie, _vFamille = vue_famille, _vSimple = vue_simple;
window.vue_erosion = () => _vErosion() + plusLoin(['erosion'], 'Ouvrages de référence : érosion et génie végétal');
window.vue_feu = () => _vFeu() + plusLoin(['feu']);
window.vue_seismes = () => _vSeismes() + plusLoin((ONGLET.seismes || 'seismes') === 'volcans' ? ['volcan'] : ['seisme']);
window.vue_pluie = () => _vPluie() + plusLoin(['inondation']);
window.vue_famille = () => _vFamille() + plusLoin(['famille', 'enfant'], 'Guides officiels et livres pour les enfants');
window.vue_livres = vue_livres;
window.vue_simple = () => {
  if (SIMPLE === '__livres' && VUE !== 'apprendre') {
    const p = S.profils.find(x => x.id === S.profilActif) || S.profils[0];
    return `<div class="simple-haut"><div class="avatars">${S.profils.map(x => `<button class="av ${x.id === p.id ? 'actif' : ''}" data-a="profilActif" data-id="${x.id}">${esc(x.avatar)}<small>${esc(x.nom)}</small></button>`).join('')}</div><button class="btn" data-a="modeSimple">↩️ Mode complet</button></div>` + vueLivresEnfants();
  }
  return _vSimple().replace(/(<button style="--c:#c0392b" data-a="simpleNumeros">.*?<\/button>)/, '$1<button style="--c:#8e5a2b" data-a="simpleLivres"><span>📚</span>Les livres</button>');
};

/* ---------- actions ---------- */
['livreStatut', 'livFiltre'].forEach(a => CHANGE_A.add(a));
Object.assign(A, {
  livreStatut: el => { const id = el.dataset.id; S.livres ||= {}; if (el.value) S.livres[id] = { ...(S.livres[id] || {}), statut: el.value, date: new Date().toISOString() }; else delete S.livres[id]; sauver(); rendre(); },
  livFiltre: el => { const k = el.dataset.k; LIVF[k] = el.type === 'checkbox' ? el.checked : el.value; rendre(); },
  livresTheme: el => { LIVF.theme = el.dataset.v; LIVF.public = 'tous'; LIVF.statut = 'tous'; aller('livres'); },
  simpleLivres: () => { SIMPLE = '__livres'; rendre(); },
  csvLivres: () => P.fichier('Bibliotheque-risques.csv', csv([['Titre', 'Auteurs', 'Éditeur', 'Année', 'Thème', 'Public', 'Gratuit en ligne', 'Lien', 'Mon statut'],
    ...LIV.map(l => [l.titre, l.auteurs, l.editeur || '', l.annee || '', livTheme(l.theme)[2], LIV_PUB[l.public][1] + (l.age ? ' ' + l.age : ''), l.gratuit ? 'oui' : '', l.lien || '', (LIV_STATUTS.find(s => s[0] === statutDe(l.id)) || ['', ''])[1].replace(/^\S+ /, '')])]), 'text/csv')
});
document.addEventListener('input', ev => {
  if (ev.target.id !== 'liv-cherche') return;
  const q = ev.target.value.toLowerCase().trim(); let n = 0;
  $$('.grille-livres .livre').forEach(c => { const ok = !q || c.dataset.texte.includes(q); c.hidden = !ok; if (ok) n++; });
  const z = $('#liv-compte'); if (z) z.textContent = n + ' ouvrage(s)';
});
