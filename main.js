// La Vigie des Risques — processus principal Electron
const { app, BrowserWindow, ipcMain, dialog, shell, Menu, Tray, Notification, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
/* Banc d'essai (npm test) : données dans un dossier temporaire vide */
const BANC = process.argv.includes('--banc-essai');
if (BANC) app.setPath('userData', path.join(os.tmpdir(), 'vigie-des-risques-banc-' + process.pid));

// Mac anciens (macOS 12 sur MacBook Pro 2011) : pas d'accélération graphique, évite l'écran blanc
if (process.platform === 'darwin' && parseInt(os.release(), 10) <= 21) app.disableHardwareAcceleration();
if (!BANC && !app.requestSingleInstanceLock()) app.quit();

const DOSSIER = () => app.getPath('userData');
const FICHIER = () => path.join(DOSSIER(), 'vigie-donnees.json');
let fen, tray = null, veilleFond = true, quitter = false;
const CACHE = process.argv.includes('--cache');
const icone = n => nativeImage.createFromPath(path.join(__dirname, 'build', n));
const DOSSIER_BULLETINS = () => path.join(app.getPath('documents'), 'La Vigie des Risques', 'Bulletins');
function montrer() { if (!fen) return; if (fen.isMinimized()) fen.restore(); fen.show(); fen.focus(); }
function commande(c) { if (fen) fen.webContents.send('cmd', c); }
function creerTray() {
  if (tray) return;
  const img = icone('tray.png').resize({ width: process.platform === 'darwin' ? 18 : 16 });
  tray = new Tray(img);
  tray.setToolTip('La Vigie des Risques — veille active');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Ouvrir La Vigie', click: montrer },
    { label: 'Actualiser maintenant', click: () => commande('actualiser') },
    { label: 'Mode crise', click: () => { montrer(); commande('crise'); } },
    { label: 'Voir les alertes', click: () => { montrer(); commande('aller:alertes'); } },
    { type: 'separator' },
    { label: 'Quitter', click: () => { quitter = true; app.quit(); } }
  ]));
  tray.on('click', montrer);
}

function creer() {
  fen = new BrowserWindow({
    width: 1320, height: 860, minWidth: 900, minHeight: 600, title: 'La Vigie des Risques',
    backgroundColor: '#f4efe6', icon: path.join(__dirname, 'build', 'icone.png'),
    show: !CACHE,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false }
  });
  fen.on('close', e => { if (veilleFond && !quitter) { e.preventDefault(); fen.hide(); } });
  if (BANC) require('./tests/demarrage.js')(fen, app);
  fen.loadFile(path.join(__dirname, 'app', 'index.html'));
  fen.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  fen.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); shell.openExternal(url); } });
}
app.on('second-instance', montrer);
app.on('before-quit', () => { quitter = true; });
app.on('activate', montrer);

const menu = [
  ...(process.platform === 'darwin' ? [{ label: 'La Vigie des Risques', submenu: [{ role: 'about', label: 'À propos' }, { type: 'separator' }, { role: 'hide', label: 'Masquer' }] }] : []),
  { label: 'Fichier', submenu: [{ label: 'Dossier des données', click: () => shell.openPath(DOSSIER()) }, { type: 'separator' }, { role: 'close', label: 'Fermer la fenêtre' }, { label: 'Quitter complètement', accelerator: 'CmdOrCtrl+Q', click: () => { quitter = true; app.quit(); } }] },
  { label: 'Édition', submenu: [{ role: 'undo', label: 'Annuler' }, { role: 'redo', label: 'Rétablir' }, { type: 'separator' }, { role: 'cut', label: 'Couper' }, { role: 'copy', label: 'Copier' }, { role: 'paste', label: 'Coller' }, { role: 'selectAll', label: 'Tout sélectionner' }] },
  { label: 'Affichage', submenu: [{ role: 'reload', label: 'Recharger' }, { role: 'zoomIn', label: 'Zoom +' }, { role: 'zoomOut', label: 'Zoom −' }, { role: 'resetZoom', label: 'Taille normale' }, { role: 'togglefullscreen', label: 'Plein écran' }, { role: 'toggleDevTools', label: 'Outils de développement' }] }
];

app.whenReady().then(() => {
  if (process.platform === 'win32') app.setAppUserModelId('fr.didail84.vigiedesrisques');
  require('./socle-main.js').installer({ app, ipcMain, shell, dialog, Notification, PKG: require('./package.json'), fenetre: () => fen });
  Menu.setApplicationMenu(Menu.buildFromTemplate(menu)); creer(); if (!BANC) creerTray();
});
app.on('window-all-closed', () => { if (!veilleFond) app.quit(); });

/* ---- réseau (sans restriction CORS) ---- */
ipcMain.handle('net:fetch', async (_e, url, opts = {}) => {
  if (!/^https:\/\//.test(url)) return { ok: false, status: 0, erreur: 'adresse refusée' };
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 25000);
  try {
    const r = await fetch(url, { method: opts.method || 'GET', body: opts.body, signal: ctrl.signal,
      headers: { 'User-Agent': 'LaVigieDesRisques/' + app.getVersion() + ' (github.com/didail84/vigie-des-risques)', ...(opts.headers || {}) } });
    const text = await r.text();
    return { ok: r.ok, status: r.status, text, erreur: r.ok ? '' : text.slice(0, 200) };
  } catch (e) { return { ok: false, status: 0, erreur: e.name === 'AbortError' ? 'délai dépassé' : e.message }; }
  finally { clearTimeout(t); }
});

/* ---- données ---- */
ipcMain.handle('data:charger', () => {
  try { return JSON.parse(fs.readFileSync(FICHIER(), 'utf8')); }
  catch { return null; }
});
ipcMain.handle('data:enregistrer', (_e, json) => {
  fs.mkdirSync(DOSSIER(), { recursive: true });
  const tmp = FICHIER() + '.tmp';
  fs.writeFileSync(tmp, json); fs.renameSync(tmp, FICHIER());
  // copie de secours quotidienne (10 dernières)
  const sd = path.join(DOSSIER(), 'sauvegardes'); fs.mkdirSync(sd, { recursive: true });
  const jour = new Date().toISOString().slice(0, 10), f = path.join(sd, 'vigie-' + jour + '.json');
  if (!fs.existsSync(f)) {
    fs.writeFileSync(f, json);
    fs.readdirSync(sd).filter(x => x.endsWith('.json')).sort().reverse().slice(10).forEach(x => fs.unlinkSync(path.join(sd, x)));
  }
  return true;
});
ipcMain.handle('data:dossier', () => shell.openPath(DOSSIER()));

/* ---- fichiers ---- */
ipcMain.handle('fichier:sauver', async (_e, nom, contenu) => {
  const r = await dialog.showSaveDialog(fen, { title: 'Enregistrer', defaultPath: path.join(app.getPath('documents'), nom) });
  if (r.canceled || !r.filePath) return false;
  fs.writeFileSync(r.filePath, contenu); return true;
});
ipcMain.handle('fichier:pdf', async (_e, html, nom) => {
  const r = await dialog.showSaveDialog(fen, { title: 'Enregistrer le PDF', defaultPath: path.join(app.getPath('documents'), nom), filters: [{ name: 'PDF', extensions: ['pdf'] }] });
  if (r.canceled || !r.filePath) return false;
  const tmp = path.join(app.getPath('temp'), 'vigie-rapport-' + Date.now() + '.html');
  fs.writeFileSync(tmp, html);
  const w = new BrowserWindow({ show: false, webPreferences: { sandbox: true, javascript: false } });
  try {
    await w.loadFile(tmp);
    const pdf = await w.webContents.printToPDF({ pageSize: 'A4', printBackground: true, margins: { marginType: 'default' } });
    fs.writeFileSync(r.filePath, pdf); shell.openPath(r.filePath); return true;
  } finally { w.destroy(); fs.unlink(tmp, () => { }); }
});
ipcMain.handle('shell:ouvrir', (_e, url) => { if (/^https?:\/\//.test(url)) shell.openExternal(url); });

/* ---- veille, notifications, bulletins, mail (v2.0) ---- */
ipcMain.handle('veille:config', (_e, c) => {
  veilleFond = !!c.fond;
  try { app.setLoginItemSettings({ openAtLogin: !!c.demarrage, openAsHidden: true, args: ['--cache'] }); } catch { /* non pris en charge */ }
  if (veilleFond) creerTray(); else if (tray) { tray.destroy(); tray = null; }
  return true;
});
ipcMain.handle('notif', (_e, n) => {
  if (!Notification.isSupported()) return false;
  const x = new Notification({ title: n.titre || 'La Vigie des Risques', body: n.texte || '', icon: path.join(__dirname, 'build', 'icone.png') });
  x.on('click', () => { montrer(); commande('aller:alertes'); });
  x.show(); return true;
});
ipcMain.handle('tray:etat', (_e, alerte) => {
  if (!tray) return;
  tray.setImage(icone(alerte ? 'tray-alerte.png' : 'tray.png').resize({ width: process.platform === 'darwin' ? 18 : 16 }));
  tray.setToolTip(alerte ? 'La Vigie des Risques — alerte en cours' : 'La Vigie des Risques — veille active');
  if (process.platform === 'darwin' && app.dock) app.dock.setBadge(alerte ? '!' : '');
});
ipcMain.handle('zoom', (_e, z) => { if (fen) fen.webContents.setZoomFactor(z); });
async function htmlVersPdf(html, chemin) {
  const tmp = path.join(app.getPath('temp'), 'vigie-' + Date.now() + '.html');
  fs.writeFileSync(tmp, html);
  const w = new BrowserWindow({ show: false, webPreferences: { sandbox: true, javascript: false } });
  try { await w.loadFile(tmp); fs.writeFileSync(chemin, await w.webContents.printToPDF({ pageSize: 'A4', printBackground: true })); return chemin; }
  finally { w.destroy(); fs.unlink(tmp, () => { }); }
}
ipcMain.handle('pdf:auto', async (_e, html, nom) => {
  fs.mkdirSync(DOSSIER_BULLETINS(), { recursive: true });
  return htmlVersPdf(html, path.join(DOSSIER_BULLETINS(), nom.replace(/[^\w.-]+/g, '-')));
});
ipcMain.handle('dossier:bulletins', () => { fs.mkdirSync(DOSSIER_BULLETINS(), { recursive: true }); return shell.openPath(DOSSIER_BULLETINS()); });
ipcMain.handle('mail:envoyer', async (_e, m) => {
  try {
    const nodemailer = require('nodemailer');
    const t = nodemailer.createTransport({ service: 'gmail', auth: { user: m.user, pass: String(m.pass || '').replace(/\s+/g, '') } });
    await t.sendMail({ from: `La Vigie des Risques <${m.user}>`, to: m.a.join(', '), subject: m.sujet, text: m.texte,
      attachments: m.pdfChemin ? [{ filename: path.basename(m.pdfChemin), path: m.pdfChemin }] : [] });
    return { ok: true };
  } catch (e) { return { ok: false, erreur: /Invalid login|535/.test(e.message) ? 'identifiants Gmail refusés (vérifiez le mot de passe d’application)' : e.message }; }
});

// auto-test (utilisé uniquement pour la vérification avant livraison)
if (process.env.VIGIE_AUTOTEST) {
  app.whenReady().then(() => setTimeout(async () => {
    try {
      const r = await fen.webContents.executeJavaScript('({titre: document.title, nav: document.querySelectorAll("#nav a").length, vue: document.querySelector("#vue h1") && document.querySelector("#vue h1").textContent, mode: MODE, L: !!window.L})');
      await fen.webContents.executeJavaScript('S.famille.plan.refuge="test-ecriture"; sauver(); aller("erosion"); 1');
      await new Promise(r => setTimeout(r, 1500));
      console.log('AUTOTEST fichier', fs.existsSync(FICHIER()) && JSON.parse(fs.readFileSync(FICHIER(), 'utf8')).famille.plan.refuge, 'sauvegardes', fs.readdirSync(path.join(DOSSIER(), 'sauvegardes')).length);
      const v2 = await fen.webContents.executeJavaScript(`(async () => ({ pdf: await window.vigie.pdfAuto('<h1>Test</h1>', 'Test-auto.pdf'), notif: await window.vigie.notifier({ titre: 'T', texte: 'x' }), tray: await window.vigie.etatTray(true), mail: await window.vigie.envoyerMail({ user: 'a@gmail.com', pass: 'x', a: ['b@ex.fr'], sujet: 's', texte: 't' }), bulletin: typeof genererBulletin, crise: (ouvrirCrise(), !document.querySelector('#crise').hidden) }))()`);
      console.log('AUTOTEST v2', JSON.stringify(v2), fs.existsSync(v2.pdf));
      const pdfTest = fen.webContents.printToPDF({}).then(b => b.length);
      console.log('AUTOTEST', JSON.stringify(r), 'pdf', await pdfTest);
      const img = await fen.webContents.capturePage(); fs.writeFileSync(process.env.VIGIE_AUTOTEST, img.toPNG());
    } catch (e) { console.log('AUTOTEST ERREUR', e.message); }
    app.quit();
  }, 4000));
}
