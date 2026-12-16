/*
 * M Chute Libre — thèmes « à questions » (orthographe, grammaire, vocabulaire…).
 *
 * Un thème à questions est une simple liste d'items, rangée dans data/contenu.js (rubrique « quiz »)
 * et modifiable avec l'éditeur (editeur.html). Format d'un thème :
 *
 *   VB.QuizTheme.register({
 *     id: 'fr-orthographe', lang: 'fr', order: 2,
 *     label: 'Orthographe', description: '…', panelTitle: 'Complète',
 *     items: [
 *       { lv: 1, k: 'Homophones a / à', s: 'Il ___ faim.', a: 'a', d: ['à', 'as', 'ah'],
 *         e: 'On peut remplacer par « avait » : c’est le verbe avoir.' },
 *       { lv: 2, k: 'Nature', q: 'Nature de « vite »', s: 'Il court vite.', a: 'adverbe', d: [...], e: '…' }
 *     ]
 *   });
 *
 *   lv : 1 débutant, 2 intermédiaire, 3 avancé, 4 expert
 *   k  : la notion travaillée (affichée sous la question)
 *   s  : la phrase ; « ___ » marque le trou à compléter
 *   q  : la question (facultatif, sinon « Complète la phrase »)
 *   a  : la bonne réponse ; d : trois mauvaises réponses plausibles
 *   e  : l'explication (texte ou liste de textes) affichée en révision
 *
 * Un thème peut aussi avoir un « type » : 'ordre', 'classer' ou 'intrus' (voir activites.js).
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});

  var TEXT = {
    fr: {
      levels: [
        ['debutant', 'Débutant', 'Les bases', 1],
        ['intermediaire', 'Intermédiaire', 'Les pièges courants', 2],
        ['avance', 'Avancé', 'Niveau collège / lycée', 3],
        ['expert', 'Expert', 'Les cas les plus difficiles', 5]
      ],
      sentence: 'Phrase', question: 'Question', notion: 'Notion', fill: 'Complète la phrase'
    },
    en: {
      levels: [
        ['debutant', 'Beginner', 'The basics', 1],
        ['intermediaire', 'Intermediate', 'Common traps', 2],
        ['avance', 'Advanced', 'Secondary school level', 3],
        ['expert', 'Expert', 'The hardest cases', 5]
      ],
      sentence: 'Sentence', question: 'Question', notion: 'Topic', fill: 'Fill in the gap'
    }
  };
  var LEVEL_NUM = { debutant: 1, intermediaire: 2, avance: 3, expert: 4 };
  var BLANK = '___';

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function fill(item, word) {
    if (item.s.indexOf(BLANK) < 0) return word;
    var out = item.s.replace(BLANK, word);
    // Majuscule si le trou ouvre la phrase.
    if (item.s.indexOf(BLANK) === 0) out = out.charAt(0).toUpperCase() + out.slice(1);
    return out;
  }

  function createGenerator(theme, options) {
    var L = LEVEL_NUM[(options && options.level) || 'debutant'] || 1;
    var main = theme.items.filter(function (it) { return it.lv === L; });
    var prev = theme.items.filter(function (it) { return it.lv === L - 1; });
    if (!main.length) main = theme.items;
    var tx = TEXT[theme.lang] || TEXT.fr;
    var recent = [];
    var memory = Math.min(20, Math.floor((main.length + prev.length) * 0.6));

    function next() {
      var item, tries = 0;
      do {
        item = prev.length && Math.random() < 0.3 ? pick(prev) : pick(main);
      } while (recent.indexOf(item) >= 0 && ++tries < 30);
      recent.push(item);
      if (recent.length > memory) recent.shift();

      var choices = shuffle([item.a].concat(item.d.slice(0, 3)));
      var hasBlank = item.s.indexOf(BLANK) >= 0;
      var prompt = [{ label: tx.sentence, text: item.s, cls: 'sentence' }];
      prompt.push({ label: tx.question, text: item.q || tx.fill, cls: 'question' });
      if (item.k) prompt.push({ label: tx.notion, text: item.k, cls: 'notion' });
      return {
        prompt: prompt,
        choices: choices,
        correctIndex: choices.indexOf(item.a),
        answer: item.a,
        solution: hasBlank ? fill(item, item.a) : item.a,
        explanation: [].concat(item.e),
        format: function (w) { return hasBlank ? fill(item, w) : w; },
        notion: item.k || '',
        meta: { item: item }
      };
    }
    return { next: next };
  }

  VB.QuizTheme = {
    register: function (def) {
      var tx = TEXT[def.lang] || TEXT.fr;
      VB.Themes.register({
        id: def.id, lang: def.lang, order: def.order,
        label: def.label, description: def.description,
        panelTitle: def.panelTitle,
        available: !!(def.items && def.items.length),
        items: def.items,
        levels: tx.levels.map(function (l) {
          return { id: l[0], label: l[1], description: l[2], startLevel: l[3] };
        }),
        type: def.type || 'quiz',
        createGenerator: function (options) {
          // Autres activités (remettre dans l'ordre, classer, trouver l'intrus) : voir activites.js.
          var act = def.type && VB.Activities && VB.Activities.TYPES[def.type];
          if (act) return act.create(def, (options && options.level) || 'debutant');
          return createGenerator(def, options);
        }
      });
    },
    fill: fill,
    BLANK: BLANK
  };

  // Tous les thèmes à questions de data/contenu.js (modifiables avec l'éditeur).
  if (VB.CONTENT && VB.CONTENT.quiz) VB.CONTENT.quiz.forEach(function (def) { VB.QuizTheme.register(def); });
})(typeof window !== 'undefined' ? window : globalThis);
