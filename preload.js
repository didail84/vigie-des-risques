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
