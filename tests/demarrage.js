'use strict';
/* « electron . --banc-essai » : ouvre La Vigie des Risques avec un dossier de données temporaire vide
   et vérifie que l'interface et le socle démarrent sans erreur (code 0), sinon code 1. */
module.exports = function demarrage(win, app) {
  const erreurs = [];
  win.webContents.on('console-message', (ev) => { const lvl = ev.level, msg = ev.message; if (lvl === 3 || lvl === 'error') erreurs.push(String(msg).slice(0, 300)); });
  win.webContents.once('did-finish-load', async () => {
    await new Promise((r) => setTimeout(r, 6000));
    let etat = {};
    try {
      etat = await win.webContents.executeJavaScript(`({
        socle: !!(window.Socle && Socle.pret),
        bouton: !!document.querySelector('#etat .vg-sc'),
        ecrans: Socle.recherche.chercher('', 300).filter(function (r) { return r.groupe === 'Écrans'; }).length,
        commandeBase: Socle.recherche.chercher('base commune', 20).some(function (r) { return r.groupe === 'Commandes'; }),
        nav: document.querySelectorAll('#nav a').length,
        plantages: Socle.plantages.liste().length
      })`);
      await win.webContents.executeJavaScript("S.famille.plan.refuge = 'banc'; sauver(); 1");
      await new Promise((r) => setTimeout(r, 1200));
      etat.miroir = await win.webContents.executeJavaScript("(JSON.parse(localStorage.getItem('vigie-donnees') || '{}').famille || {plan: {}}).plan.refuge === 'banc'");
    } catch (e) { erreurs.push(String(e)); }
    const bloquantes = erreurs.filter((m) => /Uncaught|is not defined|is not a function|Cannot read prop|Content Security Policy/i.test(m));
    const ok = !bloquantes.length && etat.socle && etat.bouton && etat.ecrans > 5 && etat.commandeBase && etat.miroir && etat.plantages === 0;
    console.log((ok ? '✔' : '✘') + ' Démarrage de La Vigie des Risques ' + app.getVersion() + ' : ' + JSON.stringify(etat));
    bloquantes.forEach((m) => console.log('  ✘ ' + m));
    setTimeout(() => app.exit(ok ? 0 : 1), 50);
  });
};
