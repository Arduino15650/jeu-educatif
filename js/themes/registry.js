/*
 * M Chute Libre — registre des thèmes.
 *
 * Un thème est un objet :
 *   {
 *     id: 'fr-conjugaison',
 *     lang: 'fr' | 'en',                 langue étudiée
 *     label: 'Conjugaison',
 *     description: '…',
 *     available: true,                    false = affiché « bientôt »
 *     levels: [{ id, label }],            niveaux proposés avant la partie
 *     createGenerator(options) -> { next() }
 *   }
 *
 * next() renvoie une question :
 *   {
 *     prompt: [{ label, text }],          cases affichées en haut (sujet, verbe, temps…)
 *     choices: ['…', '…', '…', '…'],      réponses proposées sur les briques
 *     correctIndex: 0,
 *     answer: '…',                        bonne réponse (texte d'une brique)
 *     solution: '…',                      réponse complète affichée en révision
 *     explanation: ['…'],                 règle(s) à afficher en révision
 *     meta: {}                            libre
 *   }
 *
 * Pour ajouter un thème : créer js/themes/<id>/theme.js qui appelle VB.Themes.register(...),
 * puis l'ajouter dans index.html. Le moteur de jeu n'a pas besoin d'être modifié.
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});
  var themes = [];

  VB.Themes = {
    register: function (theme) {
      themes = themes.filter(function (t) { return t.id !== theme.id; });
      themes.push(theme);
    },
    get: function (id) {
      for (var i = 0; i < themes.length; i++) if (themes[i].id === id) return themes[i];
      return null;
    },
    list: function (lang) {
      return themes.filter(function (t) { return t.lang === lang; })
        .sort(function (a, b) { return (b.available ? 1 : 0) - (a.available ? 1 : 0) || (a.order || 99) - (b.order || 99); });
    }
  };

  // Les thèmes s'enregistrent eux-mêmes (voir js/themes/*/theme.js). Pour annoncer un thème à venir :
  // VB.Themes.register({ id: '…', lang: 'fr', label: '…', description: '…', available: false });
})(typeof window !== 'undefined' ? window : globalThis);
