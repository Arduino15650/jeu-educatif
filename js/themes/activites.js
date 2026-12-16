/*
 * M Chute Libre — activités pédagogiques autres que « compléter la phrase ».
 *
 * Elles sont rangées dans data/contenu.js avec les thèmes à questions (rubrique « quiz ») et se
 * modifient avec l'éditeur. Le champ « type » du thème choisit l'activité :
 *
 *   type: 'ordre'   — Remettre la phrase dans l'ordre.
 *       { lv, k, s: 'Hier soir / nous / sommes allés / au cinéma.', q?, e }
 *       s : la phrase correcte ; « / » sépare les morceaux (sinon chaque mot est un morceau).
 *       Chaque pièce porte un des morceaux qui restent : il faut poser le suivant dans l'ordre.
 *
 *   type: 'classer' — Classer : poser le mot dans la bonne colonne du plateau.
 *       { lv, k, w: 'rapidement', s?, c: ['nom', 'verbe', 'adverbe'], a: 'adverbe', e }
 *       c : 2 ou 3 catégories (une colonne chacune) ; a : la bonne catégorie ;
 *       s : phrase facultative qui donne le contexte (« Il marche vite. » pour « marche »).
 *       Les mots qui ont les mêmes catégories arrivent à la suite : les colonnes restent en place.
 *
 *   type: 'intrus'  — Trouver l'intrus.
 *       { lv, k, a: 'beauté', d: ['chanter', 'danser', 'courir'], q?, e }
 *       a : l'intrus ; d : les trois mots qui vont ensemble.
 *
 * Ces générateurs renvoient des questions au format du registre (voir registry.js), avec en plus :
 *   mode: 'zones', zones: [...]   la réponse se donne par la colonne où l'on pose la pièce ;
 *   feedbackText                   texte affiché dans le retour « juste / faux » (sinon solution) ;
 *   notion                         la notion travaillée (suivi des erreurs) ;
 *   onResult(ok, final)            appelé quand la pièce est posée (final : plus de nouvelle tentative).
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});
  var LEVEL_NUM = { debutant: 1, intermediaire: 2, avance: 3, expert: 4 };

  var TEXT = {
    fr: {
      instruction: 'Consigne',
      ordreQ: 'Remets la phrase dans l’ordre : pose le morceau qui vient ensuite.',
      built: 'Phrase en cours', left: 'Morceaux restants', step: 'Étape {i} / {n}',
      classerQ: 'Pose le mot dans la bonne colonne.', word: 'Mot', context: 'Dans la phrase',
      intrusQ: 'Trouve l’intrus : le mot qui ne va pas avec les autres.', series: 'Série', intrus: 'Intrus : ',
      notion: 'Notion'
    },
    en: {
      instruction: 'Task',
      ordreQ: 'Put the sentence back in order: drop the next chunk.',
      built: 'Sentence so far', left: 'Chunks left', step: 'Step {i} / {n}',
      classerQ: 'Drop the word in the right column.', word: 'Word', context: 'In the sentence',
      intrusQ: 'Find the odd one out.', series: 'Series', intrus: 'Odd one out: ',
      notion: 'Topic'
    }
  };

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function fmt(s, v) { Object.keys(v).forEach(function (k) { s = s.replace('{' + k + '}', v[k]); }); return s; }

  /*
   * Tirage des items d'un niveau : surtout le niveau choisi, parfois le précédent (révision),
   * sans revoir trop vite le même item.
   */
  function makePicker(items, level) {
    var L = LEVEL_NUM[level] || 1;
    var main = items.filter(function (it) { return it.lv === L; });
    var prev = items.filter(function (it) { return it.lv === L - 1; });
    if (!main.length) main = items.slice();
    var recent = [];
    var memory = Math.min(20, Math.floor((main.length + prev.length) * 0.6));
    return function (filter) {
      var pool = prev.length && Math.random() < 0.3 ? prev : main;
      if (filter) {
        var f = pool.filter(filter);
        if (!f.length) f = main.filter(filter);
        if (f.length) pool = f;
      }
      var item, tries = 0;
      do { item = pool[Math.floor(Math.random() * pool.length)]; } while (recent.indexOf(item) >= 0 && ++tries < 30);
      recent.push(item);
      if (recent.length > memory) recent.shift();
      return item;
    };
  }

  // « Hier soir / nous / sommes allés » -> morceaux ; sans « / », chaque mot est un morceau.
  function segments(s) {
    s = String(s || '').trim();
    var parts = s.indexOf('/') >= 0 ? s.split('/') : s.split(/\s+/);
    return parts.map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function sentence(s) { return segments(s).join(' '); }

  // ---------------------------------------------------------------- Remettre dans l'ordre
  function createOrdre(theme, level) {
    var tx = TEXT[theme.lang] || TEXT.fr;
    var pick = makePicker(theme.items, level);
    var cur = null;

    function start() {
      var item = pick();
      cur = { item: item, segs: segments(item.s), pos: 0 };
    }

    function next() {
      // La phrase se termine quand il ne reste qu'un morceau : il se place tout seul.
      if (!cur || cur.pos >= cur.segs.length - 1) start();
      var c = cur, item = c.item, segs = c.segs;
      var expected = segs[c.pos];
      var remaining = segs.slice(c.pos);
      var uniq = remaining.filter(function (x, i) { return remaining.indexOf(x) === i; });
      var others = shuffle(uniq.filter(function (x) { return x !== expected; })).slice(0, 3);
      var choices = shuffle([expected].concat(others));
      var built = segs.slice(0, c.pos).join(' ');
      var last = c.pos === segs.length - 2; // cette étape termine la phrase
      var full = segs.join(' ');
      var after = function (w) { return (built ? built + ' ' : '') + w; };
      return {
        prompt: [
          { label: tx.built, text: built ? built + ' …' : '…', cls: 'sentence' },
          { label: tx.left, text: shuffle(remaining.slice()).join('  ·  '), cls: 'question' },
          { label: tx.instruction + ' · ' + fmt(tx.step, { i: c.pos + 1, n: segs.length - 1 }), text: item.q || tx.ordreQ, cls: 'notion' }
        ],
        choices: choices,
        correctIndex: choices.indexOf(expected),
        answer: expected,
        solution: full,
        feedbackText: last ? full : after(expected) + ' …',
        explanation: [].concat(item.e || []),
        notion: item.k || '',
        format: function (w) { return after(w) + ' …'; },
        onResult: function (ok, final) { if (ok || final) c.pos++; },
        meta: { item: item, step: c.pos }
      };
    }
    return { next: next };
  }

  // ---------------------------------------------------------------- Classer
  function createClasser(theme, level) {
    var tx = TEXT[theme.lang] || TEXT.fr;
    var pick = makePicker(theme.items, level);
    var key = null, left = 0;
    function catKey(it) { return (it.c || []).join('|'); }

    function next() {
      // Une série de 4 à 6 mots avec les mêmes colonnes, puis on change de catégories.
      var item;
      if (key && left > 0) item = pick(function (it) { return catKey(it) === key; });
      else item = pick();
      if (catKey(item) !== key) { key = catKey(item); left = 4 + Math.floor(Math.random() * 3); }
      left--;
      var zones = item.c.slice();
      var right = zones.indexOf(item.a);
      return {
        mode: 'zones',
        zones: zones,
        zoneAnswer: right,
        prompt: [
          { label: tx.word, text: item.w, cls: 'sentence' },
          { label: tx.context, text: item.s || '', cls: 'question' },
          { label: tx.instruction, text: item.q || tx.classerQ, cls: 'question' },
          { label: tx.notion, text: item.k || '', cls: 'notion' }
        ].filter(function (p) { return p.text; }),
        choices: [item.w],
        correctIndex: 0,
        answer: item.a,
        solution: item.w + ' → ' + item.a,
        explanation: [].concat(item.e || []),
        notion: item.k || '',
        format: function (zone) { return item.w + ' → ' + zone; },
        meta: { item: item }
      };
    }
    return { next: next };
  }

  // ---------------------------------------------------------------- Trouver l'intrus
  function createIntrus(theme, level) {
    var tx = TEXT[theme.lang] || TEXT.fr;
    var pick = makePicker(theme.items, level);
    function next() {
      var item = pick();
      var choices = shuffle([item.a].concat((item.d || []).slice(0, 3)));
      return {
        prompt: [
          { label: tx.series, text: choices.join('  ·  '), cls: 'sentence' },
          { label: tx.instruction, text: item.q || tx.intrusQ, cls: 'question' },
          { label: tx.notion, text: item.k || '', cls: 'notion' }
        ].filter(function (p) { return p.text; }),
        choices: choices,
        correctIndex: choices.indexOf(item.a),
        answer: item.a,
        solution: tx.intrus + item.a,
        explanation: [].concat(item.e || []),
        notion: item.k || '',
        format: function (w) { return tx.intrus + w; },
        meta: { item: item }
      };
    }
    return { next: next };
  }

  VB.Activities = {
    TYPES: {
      ordre: { create: createOrdre, label: 'Remettre dans l’ordre' },
      classer: { create: createClasser, label: 'Classer' },
      intrus: { create: createIntrus, label: 'Trouver l’intrus' }
    },
    segments: segments,
    sentence: sentence,
    makePicker: makePicker
  };
})(typeof window !== 'undefined' ? window : globalThis);
