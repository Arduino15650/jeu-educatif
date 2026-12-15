/* M Chute Libre — pont de la fenêtre du mot de passe de l'éditeur. */
'use strict';
const { contextBridge, ipcRenderer } = require('electron');
const mode = (process.argv.find((a) => a.indexOf('--mcl-mode=') === 0) || '').slice(11);

contextBridge.exposeInMainWorld('MCL_MDP', {
  mode: mode,
  valider: (mdp) => ipcRenderer.invoke('mcl-mdp-valider', String(mdp)),
  annuler: () => ipcRenderer.send('mcl-mdp-annuler')
});
