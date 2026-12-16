/*
 * M Chute Libre — choix du contenu du jeu.
 *
 * Le contenu (questions, verbes, niveaux) vient de data/contenu.js.
 * Quand on enregistre dans l’éditeur, une copie est aussi gardée dans le navigateur (localStorage) :
 * le jeu l’utilise tout de suite si elle est plus récente que le fichier.
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});
  var KEY = 'mcl.contenu';
  var file = root.MCL_CONTENU;

  function readLocal() {
    try {
      var raw = root.localStorage && root.localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  /*
   * Copie du navigateur faite avec une version plus ancienne du jeu : on lui ajoute les thèmes et activités
   * apparus depuis (ceux du fichier qu'elle ne connaît pas). Un thème supprimé exprès n'est pas remis ensuite,
   * car la copie prend alors le numéro de version du fichier.
   */
  function addNewThemes(local, file) {
    if (!file || !Array.isArray(file.quiz) || (local.version || 1) >= (file.version || 1)) return local;
    var ids = local.quiz.map(function (t) { return t.id; });
    file.quiz.forEach(function (t) { if (ids.indexOf(t.id) < 0) local.quiz.push(JSON.parse(JSON.stringify(t))); });
    local.version = file.version;
    return local;
  }

  var local = readLocal();
  var content = file;
  if (local && local.conjugaison && local.quiz && (!file || String(local.updated) > String(file.updated))) content = addNewThemes(local, file);

  VB.CONTENT = content;
  VB.CONTENT_SOURCE = content === file ? 'file' : 'local';
  VB.FR_VERBS = content.conjugaison.fr.verbs;

  VB.ContentStore = {
    KEY: KEY,
    file: file,
    readLocal: readLocal,
    addNewThemes: addNewThemes,
    saveLocal: function (c) { root.localStorage.setItem(KEY, JSON.stringify(c)); },
    clearLocal: function () { root.localStorage.removeItem(KEY); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
