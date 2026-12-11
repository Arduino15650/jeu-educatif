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

  var local = readLocal();
  var content = file;
  if (local && local.conjugaison && local.quiz && (!file || String(local.updated) > String(file.updated))) content = local;

  VB.CONTENT = content;
  VB.CONTENT_SOURCE = content === file ? 'file' : 'local';
  VB.FR_VERBS = content.conjugaison.fr.verbs;

  VB.ContentStore = {
    KEY: KEY,
    file: file,
    readLocal: readLocal,
    saveLocal: function (c) { root.localStorage.setItem(KEY, JSON.stringify(c)); },
    clearLocal: function () { root.localStorage.removeItem(KEY); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
