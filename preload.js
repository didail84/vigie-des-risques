const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('vigie', {
  fetch: (url, opts) => ipcRenderer.invoke('net:fetch', url, opts),
  charger: () => ipcRenderer.invoke('data:charger'),
  enregistrer: json => ipcRenderer.invoke('data:enregistrer', json),
  dossierDonnees: () => ipcRenderer.invoke('data:dossier'),
  sauverFichier: (nom, contenu) => ipcRenderer.invoke('fichier:sauver', nom, contenu),
  pdf: (html, nom) => ipcRenderer.invoke('fichier:pdf', html, nom),
  ouvrir: url => ipcRenderer.invoke('shell:ouvrir', url),
  configVeille: c => ipcRenderer.invoke('veille:config', c),
  notifier: n => ipcRenderer.invoke('notif', n),
  etatTray: a => ipcRenderer.invoke('tray:etat', a),
  zoom: z => ipcRenderer.invoke('zoom', z),
  pdfAuto: (html, nom) => ipcRenderer.invoke('pdf:auto', html, nom),
  dossierBulletins: () => ipcRenderer.invoke('dossier:bulletins'),
  envoyerMail: m => ipcRenderer.invoke('mail:envoyer', m),
  surCommande: cb => ipcRenderer.on('cmd', (_e, c) => cb(c))
});

/* Socle 2.0 : sauvegardes sur le disque, base commune, liens entre logiciels */

contextBridge.exposeInMainWorld('socleDisque', {
  electron: true,
  listerSauvegardes: (l) => ipcRenderer.invoke('socle:listerSauvegardes', l),
  ecrireSauvegarde: (l, f, t, m) => ipcRenderer.invoke('socle:ecrireSauvegarde', l, f, t, m),
  lireSauvegarde: (l, id) => ipcRenderer.invoke('socle:lireSauvegarde', l, id),
  supprimerSauvegarde: (l, id) => ipcRenderer.invoke('socle:supprimerSauvegarde', l, id),
  copierVers: (d, l, f, t) => ipcRenderer.invoke('socle:copierVers', d, l, f, t),
  choisirDossier: () => ipcRenderer.invoke('socle:choisirDossier'),
  lireBase: () => ipcRenderer.invoke('socle:lireBase'),
  ecrireBase: (t) => ipcRenderer.invoke('socle:ecrireBase', t),
  enregistrerSous: (n, c) => ipcRenderer.invoke('socle:enregistrerSous', n, c),
  ouvrirExterne: (u) => ipcRenderer.invoke('socle:ouvrirExterne', u),
  notifier: (t, x) => ipcRenderer.invoke('socle:notifier', t, x),
  ouvrirLien: (u) => ipcRenderer.invoke('socle:ouvrirLien', u),
  surLien: (fn) => ipcRenderer.on('socle:lien', (e, url) => fn(url))
});
