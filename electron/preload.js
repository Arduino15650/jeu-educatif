/*
 * M Chute Libre — pont entre le jeu et l'application Windows.
 * Le jeu y trouve window.MCL_APP (absent dans un navigateur ou sur le Raspberry Pi).
 */
'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('MCL_APP', {
  quitter: () => ipcRenderer.send('mcl-quitter'),
  version: ipcRenderer.sendSync('mcl-version')
});
