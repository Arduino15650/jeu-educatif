/*
 * M Chute Libre — version Windows (application installable, faite avec Electron).
 *
 * - démarre le serveur du jeu (serveur/serveur.js) sur ce PC seulement (127.0.0.1, port 47615) ;
 * - ouvre le jeu en plein écran, sans navigateur ;
 * - le contenu modifié dans l'éditeur est gardé dans le dossier de l'utilisateur
 *   (%APPDATA%\M Chute Libre\donnees), il n'est donc jamais écrasé par une mise à jour ;
 * - au lancement, cherche une nouvelle version sur GitHub (Releases) et l'installe.
 *
 * L'éditeur est protégé par un mot de passe (choisi à sa première ouverture, gardé sous forme d'empreinte
 * dans donnees/editeur.json ; mot de passe oublié : supprimer ce fichier).
 *
 * Raccourcis : F11 plein écran · Ctrl+E éditeur · Ctrl+R recharger · Ctrl+Q ou Alt+F4 quitter.
 * Sur l'écran d'accueil du jeu : bouton « Quitter ».
 */
'use strict';
const { app, BrowserWindow, Menu, dialog, shell, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const BUNDLED = path.join(ROOT, 'data', 'contenu.js');

let base = '';          // http://127.0.0.1:<port>/
let gameWin = null;
let editorWin = null;

if (!app.requestSingleInstanceLock()) { app.quit(); }
app.on('second-instance', () => { if (gameWin) { if (gameWin.isMinimized()) gameWin.restore(); gameWin.focus(); } });

// ------------------------------------------------------------------ contenu
// donnees/contenu.js          : le contenu utilisé (modifiable avec l'éditeur)
// donnees/contenu-fourni.js   : copie du contenu livré avec la version installée (pour savoir si on l'a modifié)
function dataDir() { return path.join(app.getPath('userData'), 'donnees'); }

function read(f) { try { return fs.readFileSync(f); } catch (e) { return null; } }

function prepareContent() {
  const dir = dataDir();
  const current = path.join(dir, 'contenu.js');
  const seed = path.join(dir, 'contenu-fourni.js');
  fs.mkdirSync(dir, { recursive: true });
  const bundled = fs.readFileSync(BUNDLED);
  const cur = read(current);
  const old = read(seed);

  if (!cur) {                                   // premier lancement
    fs.writeFileSync(current, bundled);
    fs.writeFileSync(seed, bundled);
    return;
  }
  if (old && old.equals(bundled)) return;       // rien de nouveau dans la mise à jour
  if (old && cur.equals(old)) {                 // contenu jamais modifié : on prend le nouveau
    fs.writeFileSync(current, bundled);
    fs.writeFileSync(seed, bundled);
    return;
  }
  // La mise à jour apporte un nouveau contenu ET le contenu a été modifié sur ce PC : on demande.
  const choice = dialog.showMessageBoxSync({
    type: 'question',
    title: 'M Chute Libre',
    message: 'La nouvelle version du jeu contient un nouveau contenu (questions, verbes…).',
    detail: 'Vous avez aussi modifié le contenu sur ce PC avec l’éditeur.\n\n' +
      '« Garder mes modifications » : rien ne change.\n' +
      '« Prendre le nouveau contenu » : vos modifications sont remplacées ' +
      '(elles restent récupérables dans l’éditeur : Plus ▾ → Sauvegardes du serveur).',
    buttons: ['Garder mes modifications', 'Prendre le nouveau contenu'],
    defaultId: 0, cancelId: 0, noLink: true
  });
  if (choice === 1) {
    const backups = path.join(dir, 'sauvegardes');
    fs.mkdirSync(backups, { recursive: true });
    const d = new Date(), p = (n) => String(n).padStart(2, '0');
    const stamp = d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
    fs.writeFileSync(path.join(backups, 'contenu-' + stamp + '.js'), cur);
    fs.writeFileSync(current, bundled);
  } else {
    addNewThemes(current, cur, old, bundled);
  }
  fs.writeFileSync(seed, bundled);              // on ne repose pas la question pour ce contenu-là
}

// « Garder mes modifications » : on ajoute quand même les thèmes et activités apparus dans cette version
// (absents de l'ancien contenu fourni et du contenu du PC). Les questions modifiées ne sont pas touchées.
function addNewThemes(current, cur, old, bundled) {
  try {
    const parse = (buf) => { const t = buf.toString('utf8'); return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); };
    const mine = parse(cur), fresh = parse(bundled), before = old ? parse(old) : { quiz: [] };
    const known = new Set(mine.quiz.map((t) => t.id).concat(before.quiz.map((t) => t.id)));
    const added = fresh.quiz.filter((t) => !known.has(t.id));
    if (!added.length) return;
    mine.quiz = mine.quiz.concat(added);
    mine.version = Math.max(mine.version || 1, fresh.version || 1);
    const { serialize } = require('../tools/exporter-contenu.js');
    fs.writeFileSync(current, serialize(mine), 'utf8');
  } catch (e) { /* contenu illisible : on le laisse tel quel */ }
}

// ------------------------------------------------------------------ mot de passe de l'éditeur
// donnees/editeur.json : { "empreinte": "scrypt$<sel>$<empreinte>" } (le mot de passe lui-même n'est jamais écrit).
function passwordFile() { return path.join(dataDir(), 'editeur.json'); }
function readHash() {
  try { return JSON.parse(fs.readFileSync(passwordFile(), 'utf8')).empreinte || ''; } catch (e) { return ''; }
}
function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  return 'scrypt$' + salt + '$' + crypto.scryptSync(pw, salt, 32).toString('hex');
}
function checkPassword(pw) {
  const parts = readHash().split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt' || !pw) return false;
  const want = Buffer.from(parts[2], 'hex');
  const got = crypto.scryptSync(String(pw), parts[1], want.length);
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}

// Demande le mot de passe (ou le fait choisir la première fois). Renvoie une promesse : le mot de passe, ou null.
let pwWin = null;
function askPassword(parent) {
  if (pwWin) { pwWin.focus(); return Promise.resolve(null); }
  const mode = readHash() ? 'verifier' : 'creer';
  return new Promise((resolve) => {
    let result = null;
    pwWin = new BrowserWindow({
      parent: parent || undefined, modal: !!parent, width: 460, height: mode === 'creer' ? 400 : 310,
      resizable: false, minimizable: false, maximizable: false, fullscreenable: false,
      autoHideMenuBar: true, backgroundColor: '#0f1024', icon: ICON, title: 'M Chute Libre — Éditeur',
      webPreferences: {
        contextIsolation: true, sandbox: true, preload: path.join(__dirname, 'preload-mdp.js'),
        additionalArguments: ['--mcl-mode=' + mode]
      }
    });
    pwWin.setMenu(null);
    pwWin.loadFile(path.join(__dirname, 'mot-de-passe.html'));
    const onCheck = (e, pw) => {
      if (!pwWin || e.sender !== pwWin.webContents) return false;
      if (mode === 'creer') {
        if (String(pw).length < 4) return false;
        fs.mkdirSync(dataDir(), { recursive: true });
        fs.writeFileSync(passwordFile(), JSON.stringify({ empreinte: hashPassword(pw) }, null, 2));
      } else if (!checkPassword(pw)) {
        return false;
      }
      result = pw;
      setImmediate(() => { if (pwWin) pwWin.close(); });
      return true;
    };
    const onCancel = (e) => { if (pwWin && e.sender === pwWin.webContents) pwWin.close(); };
    ipcMain.removeHandler('mcl-mdp-valider');
    ipcMain.handle('mcl-mdp-valider', onCheck);
    ipcMain.on('mcl-mdp-annuler', onCancel);
    pwWin.on('closed', () => {
      pwWin = null;
      ipcMain.removeHandler('mcl-mdp-valider');
      ipcMain.removeListener('mcl-mdp-annuler', onCancel);
      resolve(result);
    });
  });
}

// ------------------------------------------------------------------ fenêtres
const ICON = path.join(ROOT, 'build', 'icon.png');

function openGame() {
  gameWin = new BrowserWindow({
    width: 1280, height: 800, fullscreen: true, backgroundColor: '#000000',
    autoHideMenuBar: true, icon: ICON, title: 'M Chute Libre',
    webPreferences: {
      contextIsolation: true, sandbox: true, autoplayPolicy: 'no-user-gesture-required',
      preload: path.join(__dirname, 'preload.js')
    }
  });
  gameWin.loadURL(base);
  gameWin.on('closed', () => { gameWin = null; app.quit(); });
  keepInside(gameWin);
}

function openEditor() {
  if (editorWin) { editorWin.focus(); return; }
  if (gameWin && gameWin.isFullScreen()) gameWin.setFullScreen(false);
  askPassword(gameWin).then((pw) => { if (pw) createEditor(pw); });
}

function createEditor(pw) {
  if (editorWin) { editorWin.focus(); return; }
  editorWin = new BrowserWindow({
    width: 1280, height: 850, autoHideMenuBar: true, icon: ICON, title: 'M Chute Libre — Éditeur',
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  editorWin.maximize();
  // Le mot de passe déjà tapé sert aux enregistrements (l'éditeur ne le redemande pas).
  editorWin.webContents.on('dom-ready', () => {
    if (editorWin) editorWin.webContents.executeJavaScript('try { sessionStorage.setItem("mcl.mdp", ' + JSON.stringify(pw) + '); } catch (e) {}');
  });
  editorWin.loadURL(base + 'editeur.html');
  editorWin.on('closed', () => { editorWin = null; });
  keepInside(editorWin);
}

// Raccourcis traités AVANT le jeu : le jeu utilise Alt et Ctrl comme boutons de la borne
// et bloque ces touches, ce qui empêchait Alt+F4 de fermer la fenêtre en plein écran.
function shortcuts(win) {
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    const key = (input.key || '').toLowerCase();
    const ctrl = input.control || input.meta;
    if (input.alt && key === 'f4') { e.preventDefault(); win.close(); }
    else if (ctrl && key === 'q') { e.preventDefault(); askQuit(win); }
    else if (key === 'f11') { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
    else if (ctrl && key === 'e') { e.preventDefault(); openEditor(); }
    else if (ctrl && key === 'r') { e.preventDefault(); win.reload(); }
  });
}

function askQuit(win) {
  const r = dialog.showMessageBoxSync(win || undefined, {
    type: 'question', title: 'M Chute Libre', message: 'Quitter M Chute Libre ?',
    buttons: ['Quitter', 'Continuer à jouer'], defaultId: 0, cancelId: 1, noLink: true
  });
  if (r === 0) app.quit();
}
ipcMain.on('mcl-quitter', (e) => askQuit(BrowserWindow.fromWebContents(e.sender)));
ipcMain.on('mcl-version', (e) => { e.returnValue = app.getVersion(); });

// Les liens du jeu restent dans l'application ; les liens vers Internet s'ouvrent dans le navigateur.
function keepInside(win) {
  shortcuts(win);
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(base)) {
      if (url.indexOf('editeur.html') >= 0) openEditor();
      else if (gameWin) { gameWin.focus(); gameWin.loadURL(url); }
    } else if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith(base)) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); }
  });
  // « Enregistrer » de l'éditeur demande avant de fermer s'il reste des modifications.
  win.webContents.on('will-prevent-unload', (e) => {
    const r = dialog.showMessageBoxSync(win, {
      type: 'warning', title: 'M Chute Libre', message: 'Des modifications ne sont pas enregistrées.',
      buttons: ['Fermer quand même', 'Annuler'], defaultId: 1, cancelId: 1, noLink: true
    });
    if (r === 0) e.preventDefault();
  });
}

function buildMenu() {
  const focused = () => BrowserWindow.getFocusedWindow();
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Jeu', submenu: [
      { label: 'Jouer', click: () => { if (gameWin) gameWin.focus(); } },
      { label: 'Éditeur du contenu', accelerator: 'CmdOrCtrl+E', click: openEditor },
      { type: 'separator' },
      { label: 'Plein écran', accelerator: 'F11', click: () => { const w = focused(); if (w) w.setFullScreen(!w.isFullScreen()); } },
      { label: 'Recharger', accelerator: 'CmdOrCtrl+R', click: () => { const w = focused(); if (w) w.reload(); } },
      { label: 'Ouvrir le dossier du contenu', click: () => askPassword(focused()).then((pw) => { if (pw) shell.openPath(dataDir()); }) },
      { type: 'separator' },
      { label: 'Rechercher une mise à jour', click: () => checkUpdates(true) },
      { label: 'Version ' + app.getVersion(), enabled: false },
      { type: 'separator' },
      { label: 'Quitter', accelerator: 'CmdOrCtrl+Q', click: () => askQuit(focused()) }
    ] },
    { label: 'Édition', submenu: [
      { role: 'undo', label: 'Annuler' }, { role: 'redo', label: 'Rétablir' }, { type: 'separator' },
      { role: 'cut', label: 'Couper' }, { role: 'copy', label: 'Copier' }, { role: 'paste', label: 'Coller' },
      { role: 'selectAll', label: 'Tout sélectionner' }
    ] },
    { label: 'Affichage', submenu: [
      { role: 'resetZoom', label: 'Taille normale' }, { role: 'zoomIn', label: 'Agrandir' }, { role: 'zoomOut', label: 'Réduire' }
    ].concat(app.isPackaged ? [] : [{ type: 'separator' }, { role: 'toggleDevTools', label: 'Outils de développement' }]) }
  ]));
}

// ------------------------------------------------------------------ mises à jour
let updater = null;
function checkUpdates(manual) {
  if (!app.isPackaged) {
    if (manual) dialog.showMessageBox({ message: 'Les mises à jour ne marchent que dans la version installée.' });
    return;
  }
  if (!updater) {
    updater = require('electron-updater').autoUpdater;
    updater.autoDownload = true;
    updater.autoInstallOnAppQuit = true;
    updater.on('update-downloaded', (info) => {
      dialog.showMessageBox({
        type: 'info', title: 'M Chute Libre',
        message: 'La version ' + info.version + ' est prête.',
        detail: 'Elle sera installée quand vous quitterez le jeu. Redémarrer maintenant ?',
        buttons: ['Redémarrer maintenant', 'Plus tard'], defaultId: 0, cancelId: 1, noLink: true
      }).then((r) => { if (r.response === 0) updater.quitAndInstall(); });
    });
  }
  const p = updater.checkForUpdates();
  if (manual && p) {
    p.then((r) => {
      if (!r || !r.isUpdateAvailable) dialog.showMessageBox({ message: 'Le jeu est à jour (version ' + app.getVersion() + ').' });
      else dialog.showMessageBox({ message: 'Nouvelle version ' + r.updateInfo.version + ' trouvée : téléchargement en cours…' });
    }).catch((e) => dialog.showMessageBox({ type: 'warning', message: 'Recherche impossible (pas d’Internet ?)', detail: String(e && e.message || e) }));
  } else if (p) {
    p.catch(() => { /* pas d'Internet : on joue quand même */ });
  }
}

// ------------------------------------------------------------------ démarrage
app.whenReady().then(async () => {
  try {
    prepareContent();
    const { demarrer } = require(path.join(ROOT, 'serveur', 'serveur.js'));
    // Port fixe : les meilleurs scores (gardés par le navigateur intégré) sont liés à l'adresse.
    // S'il est déjà pris, on prend un port libre au hasard.
    const opts = { hote: '127.0.0.1', donnees: dataDir(), motDePasse: '', verifierMotDePasse: checkPassword };
    const { port } = await demarrer(Object.assign({ port: 47615 }, opts))
      .catch(() => demarrer(Object.assign({ port: 0 }, opts)));
    base = 'http://127.0.0.1:' + port + '/';
  } catch (e) {
    dialog.showErrorBox('M Chute Libre', 'Le jeu n’a pas pu démarrer :\n' + (e && e.stack || e));
    app.quit();
    return;
  }
  buildMenu();
  openGame();
  checkUpdates(false);
});
app.on('window-all-closed', () => app.quit());
