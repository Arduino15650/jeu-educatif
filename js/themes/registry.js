/*
 * Mots Chute Libre — registre des thèmes.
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

  // Thèmes prévus pour les prochaines étapes (affichés « bientôt »).
  var upcoming = [
    { id: 'fr-orthographe', lang: 'fr', label: 'Orthographe', description: 'Accords, homophones, pluriels', order: 2 },
    { id: 'fr-grammaire', lang: 'fr', label: 'Grammaire', description: 'Natures et fonctions des mots', order: 3 },
    { id: 'fr-syntaxe', lang: 'fr', label: 'Syntaxe', description: 'Propositions et types de phrases', order: 4 },
    { id: 'fr-vocabulaire', lang: 'fr', label: 'Vocabulaire', description: 'Familles de mots, synonymes', order: 5 },
    { id: 'en-tenses', lang: 'en', label: 'Verb tenses', description: 'Irregular verbs, present perfect…', order: 1 },
    { id: 'en-spelling', lang: 'en', label: 'Spelling', description: 'Tricky words and plurals', order: 2 },
    { id: 'en-grammar', lang: 'en', label: 'Grammar', description: 'Articles, prepositions, word order', order: 3 },
    { id: 'en-vocabulary', lang: 'en', label: 'Vocabulary', description: 'Everyday words and phrasal verbs', order: 4 }
  ];
  upcoming.forEach(function (t) { t.available = false; VB.Themes.register(t); });
})(typeof window !== 'undefined' ? window : globalThis);
