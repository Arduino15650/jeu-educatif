/*
 * M Chute Libre — éditeur du contenu (editeur.html).
 *
 * Tout le contenu du jeu (thèmes à questions, verbes, niveaux) se modifie ici.
 * « Enregistrer » :
 *   1. garde une copie dans le navigateur (le jeu l’utilise tout de suite sur cet appareil) ;
 *   2. écrit le fichier data/contenu.js (le navigateur demande où l’enregistrer la première fois),
 *      ou le télécharge si le navigateur ne sait pas écrire de fichier.
 */
(function () {
  'use strict';
  var VB = window.VB;
  var Store = VB.ContentStore;
  var C = VB.FrConj, E = VB.EnConj;

  var content = clone(VB.CONTENT);
  var saved = JSON.stringify(content);
  var view = { kind: 'quiz', id: content.quiz.length ? content.quiz[0].id : null };
  var filter = { level: 0, text: '' };
  var fileHandle = null;
  var server = null; // réponse de /api/statut quand l'éditeur est ouvert depuis le serveur du Pi

  var $ = function (id) { return document.getElementById(id); };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function dirty() { return JSON.stringify(content) !== saved; }
  function toast(msg, kind) {
    var t = $('toast');
    t.textContent = msg; t.className = 'toast show ' + (kind || '');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.className = 'toast'; }, kind === 'error' ? 6000 : 3500);
  }
  /*
   * Petite fenêtre de question dans la page (remplace prompt(), qui ne marche pas dans la version Windows).
   * opts : { title, text, input: { type, value, placeholder } | null, choices: [{ label, value }] | null, ok }
   * Renvoie une promesse : le texte tapé, la valeur du choix, ou null si on annule.
   */
  function ask(opts) {
    return new Promise(function (resolve) {
      var d = document.createElement('dialog');
      d.className = 'ask';
      var html = '<form method="dialog"><h2>' + esc(opts.title) + '</h2>' + (opts.text ? '<p>' + esc(opts.text) + '</p>' : '');
      if (opts.input) {
        html += '<input name="v" type="' + (opts.input.type || 'text') + '" value="' + esc(opts.input.value || '') + '"' +
          ' placeholder="' + esc(opts.input.placeholder || '') + '" autocomplete="off">';
      }
      if (opts.choices) {
        html += '<div class="ask-choices">' + opts.choices.map(function (c, i) {
          return '<button type="button" data-i="' + i + '">' + esc(c.label) + '</button>';
        }).join('') + '</div>';
      }
      html += '<div class="ask-actions"><button type="button" data-cancel>Annuler</button>' +
        (opts.input ? '<button type="submit" class="primary">' + esc(opts.ok || 'OK') + '</button>' : '') + '</div></form>';
      d.innerHTML = html;
      var done = false;
      function finish(v) { if (done) return; done = true; d.close(); d.remove(); resolve(v); }
      d.querySelector('[data-cancel]').onclick = function () { finish(null); };
      d.addEventListener('cancel', function (e) { e.preventDefault(); finish(null); });
      d.querySelector('form').onsubmit = function (e) {
        e.preventDefault();
        if (opts.input) finish(d.querySelector('input').value);
      };
      Array.prototype.forEach.call(d.querySelectorAll('[data-i]'), function (b) {
        b.onclick = function () { finish(opts.choices[+b.getAttribute('data-i')].value); };
      });
      document.body.appendChild(d);
      d.showModal();
      var first = d.querySelector('input') || d.querySelector('[data-i]');
      if (first) first.focus();
    });
  }
  function syncGlobals() {
    VB.CONTENT = content;
    VB.FR_VERBS = content.conjugaison.fr.verbs;
  }
  syncGlobals();

  var LEVELS = [['debutant', 'Débutant'], ['intermediaire', 'Intermédiaire'], ['avance', 'Avancé'], ['expert', 'Expert']];
  var LV_NAMES = ['', '1 · Débutant', '2 · Intermédiaire', '3 · Avancé', '4 · Expert'];

  // ---------------------------------------------------------------- Statut
  function renderStatus() {
    var src = server ? 'serveur (' + location.host + ')' : VB.CONTENT_SOURCE === 'local' ? 'copie enregistrée dans ce navigateur' : 'fichier data/contenu.js';
    var d = dirty();
    $('status').innerHTML = (d ? '<b class="warn">● Modifications non enregistrées</b>' : '<b class="ok">✓ Tout est enregistré</b>') +
      '<span>Contenu chargé depuis : ' + src + '</span>';
    document.title = (d ? '● ' : '') + 'M Chute Libre — Éditeur du contenu';
  }

  // ---------------------------------------------------------------- Barre latérale
  function renderSidebar() {
    var html = '';
    ['fr', 'en'].forEach(function (lang) {
      html += '<h3>' + (lang === 'fr' ? '🇫🇷 Français' : '🇬🇧 Anglais') + '</h3>';
      var conj = content.conjugaison[lang];
      html += navItem('conj-verbs', lang, conj.label + ' — verbes', conj.verbs.length);
      html += navItem('conj-levels', lang, conj.label + ' — niveaux et titres', '');
      content.quiz.filter(function (t) { return t.lang === lang; })
        .sort(function (a, b) { return (a.order || 99) - (b.order || 99); })
        .forEach(function (t) { html += navItem('quiz', t.id, (TYPE_ICONS[t.type || 'quiz'] || '') + t.label, t.items.length); });
    });
    html += '<button class="new-theme" id="btn-new-theme">+ Nouveau thème ou activité</button>';
    var sb = $('sidebar');
    sb.innerHTML = html;
    sb.querySelectorAll('[data-kind]').forEach(function (el) {
      el.onclick = function () { view = { kind: el.dataset.kind, id: el.dataset.id }; filter = { level: 0, text: '' }; render(); };
    });
    $('btn-new-theme').onclick = newTheme;
  }
  function navItem(kind, id, label, count) {
    var active = view.kind === kind && view.id === id ? ' active' : '';
    return '<a class="nav' + active + '" data-kind="' + kind + '" data-id="' + esc(id) + '">' + esc(label) +
      (count !== '' ? '<span class="count">' + count + '</span>' : '') + '</a>';
  }

  // ---------------------------------------------------------------- Thèmes à questions
  function quizTheme() { return content.quiz.filter(function (t) { return t.id === view.id; })[0]; }

  var TYPE_NAMES = { quiz: 'Compléter la phrase', ordre: 'Remettre dans l’ordre', classer: 'Classer', intrus: 'Trouver l’intrus' };
  var TYPE_ICONS = { quiz: '', ordre: '⇄ ', classer: '▥ ', intrus: '◎ ' };
  var TYPE_HINTS = {
    quiz: 'Dans la phrase, écris <code>___</code> (3 tirets bas) à l’endroit du trou. Sans trou, la phrase est affichée telle quelle avec la question. ' +
      'Chaque réponse doit tenir sur une pièce : 20 caractères maximum.',
    ordre: 'Écris la phrase correcte, avec sa majuscule et sa ponctuation. Sépare les morceaux par <code>/</code> ' +
      '(ex. : <code>Hier soir / nous / sommes allés / au cinéma.</code>) ; sans <code>/</code>, chaque mot est un morceau. ' +
      'De 3 à 8 morceaux, 20 caractères maximum chacun. En jeu, il faut poser les morceaux dans l’ordre.',
    classer: 'Le mot tombe sur une pièce ; le joueur le pose dans la bonne colonne du plateau. Mets 2 ou 3 catégories (une par colonne) ' +
      'et choisis la bonne. Les mots qui ont exactement les mêmes catégories arrivent à la suite. La phrase (facultative) donne le contexte.',
    intrus: 'Écris l’intrus (le mot qui ne va pas avec les autres) et les trois mots qui vont ensemble. ' +
      'L’explication dit ce qui relie les trois mots et pourquoi l’intrus est à part.'
  };
  function segs(s) { return VB.Activities ? VB.Activities.segments(s) : String(s || '').split('/'); }

  function itemProblems(it, type) {
    var p = [];
    type = type || 'quiz';
    if (type === 'ordre') {
      var sg = segs(it.s);
      if (!it.s || !it.s.trim()) p.push('La phrase est vide.');
      else if (sg.length < 3) p.push('Il faut au moins 3 morceaux.');
      else if (sg.length > 8) p.push('8 morceaux au maximum (regroupe des mots avec « / »).');
      sg.forEach(function (x) { if (x.length > 20) p.push('« ' + x + ' » est trop long pour une pièce (20 caractères max).'); });
      if (!it.e || !String(it.e).trim()) p.push('Ajoute une explication (affichée en cas d’erreur et en révision).');
      return p;
    }
    if (type === 'classer') {
      var cats = (it.c || []).filter(function (x) { return x && x.trim(); });
      if (!it.w || !it.w.trim()) p.push('Le mot est vide.');
      if (it.w && it.w.length > 20) p.push('Le mot est trop long pour une pièce (20 caractères max).');
      if (cats.length < 2) p.push('Il faut au moins 2 catégories.');
      if (new Set(cats).size !== cats.length) p.push('Deux catégories identiques.');
      cats.forEach(function (x) { if (x.length > 20) p.push('« ' + x + ' » est trop long (20 caractères max).'); });
      if (cats.indexOf(it.a) < 0) p.push('Choisis la bonne catégorie.');
      if (!it.e || !String(it.e).trim()) p.push('Ajoute une explication (affichée en cas d’erreur et en révision).');
      return p;
    }
    var all = [it.a].concat(it.d || []);
    if (type === 'quiz' && (!it.s || !it.s.trim())) p.push('La phrase est vide.');
    if (!it.a || !it.a.trim()) p.push(type === 'intrus' ? 'L’intrus est vide.' : 'La bonne réponse est vide.');
    if ((it.d || []).filter(function (x) { return x && x.trim(); }).length < 3) p.push(type === 'intrus' ? 'Il faut 3 mots qui vont ensemble.' : 'Il faut 3 mauvaises réponses.');
    var seen = {};
    all.forEach(function (x) { if (x && seen[x]) p.push('Deux réponses identiques : « ' + x + ' ».'); seen[x] = true; });
    all.forEach(function (x) { if (x && x.length > 20) p.push('« ' + x + ' » est trop long pour une pièce (20 caractères max).'); });
    if (type === 'quiz' && (it.s || '').split('___').length > 2) p.push('Un seul trou « ___ » par phrase.');
    if (!it.e || !String(it.e).trim()) p.push('Ajoute une explication (affichée en révision).');
    return p;
  }

  function renderQuiz() {
    var t = quizTheme();
    if (!t) { view = { kind: 'conj-verbs', id: 'fr' }; return render(); }
    var counts = [0, 0, 0, 0, 0];
    t.items.forEach(function (it) { counts[it.lv] = (counts[it.lv] || 0) + 1; });
    var html = '<section class="card">' +
      '<div class="card-head"><h2>' + esc(t.label) + '</h2>' +
      '<button class="danger" id="btn-del-theme">Supprimer ce thème</button></div>' +
      '<div class="grid props">' +
      field('Nom affiché', 'label', t.label) +
      field('Description (sous le nom)', 'description', t.description) +
      field('Titre du panneau en jeu', 'panelTitle', t.panelTitle) +
      '<label>Langue<select data-prop="lang"><option value="fr"' + (t.lang === 'fr' ? ' selected' : '') + '>Français</option>' +
      '<option value="en"' + (t.lang === 'en' ? ' selected' : '') + '>Anglais</option></select></label>' +
      '<label>Ordre dans le menu<input type="number" min="1" max="99" data-prop="order" value="' + esc(t.order || 99) + '"></label>' +
      '<label>Identifiant<input value="' + esc(t.id) + '" disabled title="Fixé à la création"></label>' +
      '<label>Activité<input value="' + esc(TYPE_NAMES[t.type || 'quiz']) + '" disabled title="Fixée à la création"></label>' +
      '</div></section>';

    html += '<section class="card"><div class="card-head"><h2>Questions</h2>' +
      '<div class="counts">' + [1, 2, 3, 4].map(function (l) {
        var warn = counts[l] < 5 ? ' low' : '';
        return '<span class="pill' + warn + '" title="Au moins 5 conseillées par niveau">' + LV_NAMES[l] + ' : ' + (counts[l] || 0) + '</span>';
      }).join('') + '</div></div>' +
      '<div class="toolbar">' +
      '<select id="f-level"><option value="0">Tous les niveaux</option>' + [1, 2, 3, 4].map(function (l) {
        return '<option value="' + l + '"' + (filter.level === l ? ' selected' : '') + '>' + LV_NAMES[l] + '</option>';
      }).join('') + '</select>' +
      '<input id="f-text" type="search" placeholder="Rechercher…" value="' + esc(filter.text) + '">' +
      '<button class="primary" id="btn-add-item">+ Ajouter une question</button></div>' +
      '<p class="hint">' + TYPE_HINTS[t.type || 'quiz'] + '</p>' +
      '<div class="items" id="items"></div></section>';
    $('main').innerHTML = html;

    bindProps(t, function () { renderSidebar(); });
    $('btn-del-theme').onclick = function () {
      if (!confirm('Supprimer le thème « ' + t.label + ' » et ses ' + t.items.length + ' questions ?\n(Tant que tu n’as pas cliqué sur Enregistrer, tu peux annuler.)')) return;
      content.quiz = content.quiz.filter(function (x) { return x !== t; });
      view = { kind: 'conj-verbs', id: t.lang };
      changed(); render();
    };
    $('f-level').onchange = function () { filter.level = +this.value; renderItems(t); };
    $('f-text').oninput = function () { filter.text = this.value; renderItems(t); };
    $('btn-add-item').onclick = function () {
      var type = t.type || 'quiz', lv = filter.level || 1;
      var last = t.items[0] || {};
      var it = type === 'ordre' ? { lv: lv, k: '', s: '', e: '' }
        : type === 'classer' ? { lv: lv, k: last.k || '', w: '', s: '', c: (last.c || ['', '', '']).slice(), a: '', e: '' }
        : type === 'intrus' ? { lv: lv, k: '', a: '', d: ['', '', ''], e: '' }
        : { lv: lv, k: '', s: '', q: '', a: '', d: ['', '', ''], e: '' };
      t.items.unshift(it);
      filter.text = '';
      changed(); renderItems(t);
      var first = $('items').querySelector('textarea');
      if (first) first.focus();
    };
    renderItems(t);
  }

  function renderItems(t) {
    var q = filter.text.trim().toLowerCase();
    var rows = t.items.map(function (it, i) { return { it: it, i: i }; }).filter(function (r) {
      if (filter.level && r.it.lv !== filter.level) return false;
      if (!q) return true;
      return JSON.stringify(r.it).toLowerCase().indexOf(q) >= 0;
    });
    var box = $('items');
    if (!rows.length) { box.innerHTML = '<p class="empty">Aucune question ' + (q || filter.level ? 'pour ce filtre' : '') + '.</p>'; return; }
    var type = t.type || 'quiz';
    box.innerHTML = rows.map(function (r) {
      var it = r.it, d = it.d || [];
      return '<article class="item" data-i="' + r.i + '">' +
        '<div class="item-side"><span class="num">' + (r.i + 1) + '</span>' +
        '<select data-f="lv">' + [1, 2, 3, 4].map(function (l) {
          return '<option value="' + l + '"' + (it.lv === l ? ' selected' : '') + '>' + LV_NAMES[l] + '</option>';
        }).join('') + '</select>' +
        '<button class="small" data-act="dup" title="Dupliquer">⧉ Dupliquer</button>' +
        '<button class="small danger" data-act="del" title="Supprimer">✕ Supprimer</button></div>' +
        '<div class="item-body">' + itemFields(type, it, d) +
        '<label class="wide">Explication (affichée en cas d’erreur et en révision)<textarea rows="2" data-f="e">' + esc(it.e) + '</textarea></label>' +
        '<div class="problems wide"></div>' +
        '</div></article>';
    }).join('');

    box.querySelectorAll('.item').forEach(function (el) {
      var it = t.items[+el.dataset.i];
      showProblems(el, it, type);
      el.querySelectorAll('[data-f]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          var f = inp.dataset.f;
          it[f] = f === 'lv' ? +inp.value : inp.value;
          showProblems(el, it, type); changed(true);
        });
      });
      el.querySelectorAll('[data-d]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          it.d = it.d || ['', '', ''];
          it.d[+inp.dataset.d] = inp.value;
          showProblems(el, it, type); changed(true);
        });
      });
      // Classer : catégories (une par colonne) et bonne catégorie.
      el.querySelectorAll('[data-c]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          var j = +inp.dataset.c, old = (it.c || [])[j];
          it.c = (it.c || ['', '', '']).slice();
          while (it.c.length < 3) it.c.push('');
          it.c[j] = inp.value;
          if (it.a && it.a === old) it.a = inp.value;
          it.c = it.c.filter(function (x, k) { return k < 2 || x; });
          fillAnswer(el, it);
          showProblems(el, it, type); changed(true);
        });
      });
      var sel = el.querySelector('[data-ca]');
      if (sel) sel.addEventListener('change', function () { it.a = sel.value; showProblems(el, it, type); changed(true); });
      el.querySelector('[data-act="dup"]').onclick = function () {
        t.items.splice(+el.dataset.i + 1, 0, clone(it));
        changed(); renderItems(t);
      };
      el.querySelector('[data-act="del"]').onclick = function () {
        if (!confirm('Supprimer cette question ?\n« ' + (it.s || '(vide)') + ' »')) return;
        t.items.splice(+el.dataset.i, 1);
        changed(); renderItems(t);
      };
    });
  }
  // Champs d'une question selon l'activité du thème.
  function itemFields(type, it, d) {
    var notion = '<label>Notion<input data-f="k" value="' + esc(it.k) + '"></label>';
    if (type === 'ordre') {
      var sg = segs(it.s);
      return '<label class="wide">Phrase correcte (morceaux séparés par « / »)<textarea rows="2" data-f="s" placeholder="Hier soir / nous / sommes allés / au cinéma.">' + esc(it.s) + '</textarea></label>' +
        '<label>Consigne (facultatif)<input data-f="q" value="' + esc(it.q) + '" placeholder="Remets la phrase dans l’ordre"></label>' + notion +
        '<div class="wide seg-preview">' + sg.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>';
    }
    if (type === 'classer') {
      var c = (it.c || []).slice();
      while (c.length < 3) c.push('');
      return '<label class="good">Mot à classer<input data-f="w" value="' + esc(it.w) + '"></label>' + notion +
        '<label class="wide">Phrase de contexte (facultatif)<input data-f="s" value="' + esc(it.s) + '" placeholder="Il marche vite."></label>' +
        [0, 1, 2].map(function (j) {
          return '<label>Colonne ' + (j + 1) + (j === 2 ? ' (facultatif)' : '') + '<input data-c="' + j + '" value="' + esc(c[j]) + '"></label>';
        }).join('') +
        '<label class="good">Bonne catégorie<select data-ca></select></label>';
    }
    if (type === 'intrus') {
      return '<label class="good">Intrus<input data-f="a" value="' + esc(it.a) + '"></label>' + notion +
        [0, 1, 2].map(function (j) {
          return '<label>Mot de la série ' + (j + 1) + '<input data-d="' + j + '" value="' + esc(d[j]) + '"></label>';
        }).join('') +
        '<label>Consigne (facultatif)<input data-f="q" value="' + esc(it.q) + '" placeholder="Trouve l’intrus"></label>';
    }
    return '<label class="wide">Phrase<textarea rows="2" data-f="s">' + esc(it.s) + '</textarea></label>' +
      '<label>Question (facultatif)<input data-f="q" value="' + esc(it.q) + '" placeholder="Complète la phrase"></label>' + notion +
      '<label class="good">Bonne réponse<input data-f="a" value="' + esc(it.a) + '"></label>' +
      [0, 1, 2].map(function (j) {
        return '<label class="bad">Mauvaise réponse ' + (j + 1) + '<input data-d="' + j + '" value="' + esc(d[j]) + '"></label>';
      }).join('');
  }
  function fillAnswer(el, it) {
    var sel = el.querySelector('[data-ca]');
    if (!sel) return;
    var cats = (it.c || []).filter(function (x) { return x && x.trim(); });
    sel.innerHTML = '<option value="">— choisir —</option>' + cats.map(function (x) {
      return '<option' + (x === it.a ? ' selected' : '') + '>' + esc(x) + '</option>';
    }).join('');
  }
  function showProblems(el, it, type) {
    fillAnswer(el, it);
    var prev = el.querySelector('.seg-preview');
    if (prev) prev.innerHTML = segs(it.s).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
    var p = itemProblems(it, type);
    el.classList.toggle('has-problem', p.length > 0);
    el.querySelector('.problems').innerHTML = p.map(function (x) { return '<span>⚠ ' + esc(x) + '</span>'; }).join('');
  }

  function newTheme() {
    var label;
    ask({ title: 'Nouveau thème ou activité', text: 'Nom (ex. : Géographie, Accords, Idioms…)', input: { value: '' }, ok: 'Continuer' })
      .then(function (v) {
        if (!v || !v.trim()) return null;
        label = v;
        return ask({ title: 'Langue du thème « ' + v.trim() + ' »', choices: [{ label: 'Français', value: 'fr' }, { label: 'Anglais', value: 'en' }] });
      })
      .then(function (lang) {
        if (!lang) return;
        return ask({ title: 'Activité', text: 'Ce que le joueur fait avec les pièces :', choices: Object.keys(TYPE_NAMES).map(function (k) {
          return { label: TYPE_NAMES[k], value: k };
        }) }).then(function (type) { if (type) createTheme(label, lang, type); });
      });
  }
  function createTheme(label, lang, type) {
    var base = lang + '-' + label.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    var id = base, n = 2;
    var taken = function (x) { return content.quiz.some(function (t) { return t.id === x; }) || x === 'fr-conjugaison' || x === 'en-tenses'; };
    while (taken(id)) id = base + '-' + (n++);
    var t = {
      id: id, lang: lang, order: 50, label: label.trim(), description: '',
      panelTitle: label.trim(), items: []
    };
    if (type && type !== 'quiz') t.type = type;
    content.quiz.push(t);
    view = { kind: 'quiz', id: id };
    changed(); render();
    toast('Thème créé. Ajoute des questions (au moins une par niveau), puis Enregistrer.');
  }

  // ---------------------------------------------------------------- Verbes
  var FR_FIELDS = [
    ['inf', 'Infinitif', 'text'], ['niv', 'Niveau', 'niv'], ['g', 'Groupe', 'group'],
    ['stem', 'Radical (1er/2e gr.)', 'text'], ['strong', 'Radical fort (je/tu/il/ils)', 'text'],
    ['cg', '-cer / -ger', 'cg'], ['aux', 'Auxiliaire', 'aux'],
    ['pres', 'Présent (6 formes, séparées par des virgules)', 'list'], ['imp', 'Radical imparfait', 'text'],
    ['ps', 'Passé simple : radical, type (a / i / u / in)', 'list'], ['fut', 'Radical futur', 'text'],
    ['subj', 'Subjonctif complet (6 formes)', 'list'], ['subj1', 'Radical subj. (je/tu/il/ils)', 'text'],
    ['subj2', 'Radical subj. (nous/vous)', 'text'], ['pp', 'Participe passé', 'text'], ['irr', 'Irrégulier', 'bool']
  ];
  var EN_FIELDS = [
    ['b', 'Base verb', 'text'], ['niv', 'Niveau', 'niv'], ['p', 'Past simple', 'text'], ['pp', 'Past participle', 'text'],
    ['s', '3rd person (si irrégulier)', 'text'], ['dbl', 'Double la consonne (-ing, -ed)', 'bool'], ['irr', 'Irrégulier', 'bool']
  ];

  function renderVerbs(lang) {
    var conj = content.conjugaison[lang];
    var fields = lang === 'fr' ? FR_FIELDS : EN_FIELDS;
    var key = lang === 'fr' ? 'inf' : 'b';
    var html = '<section class="card"><div class="card-head"><h2>' + esc(conj.label) + ' — verbes (' + conj.verbs.length + ')</h2>' +
      '<div class="toolbar"><input id="f-text" type="search" placeholder="Rechercher un verbe…" value="' + esc(filter.text) + '">' +
      '<button class="primary" id="btn-add-verb">+ Ajouter un verbe</button></div></div>' +
      (lang === 'fr'
        ? '<p class="hint">Les champs vides suivent les règles normales. 1er et 2e groupes : remplir surtout <b>radical</b>. 3e groupe : remplir <b>présent</b>, <b>passé simple</b>, <b>radical futur</b> et <b>participe passé</b>. ' +
          'Le niveau indique à partir de quel niveau de jeu le verbe apparaît. Clique sur « Aperçu » pour vérifier toutes les formes.</p>'
        : '<p class="hint">Regular verbs: only the base verb is needed. Irregular verbs: fill in past simple and past participle. ' +
          'Le niveau indique à partir de quel niveau de jeu le verbe apparaît. Clique sur « Aperçu » pour vérifier toutes les formes.</p>') +
      '<div id="verbs"></div></section>';
    $('main').innerHTML = html;
    $('f-text').oninput = function () { filter.text = this.value; drawVerbs(); };
    $('btn-add-verb').onclick = function () {
      var v = lang === 'fr' ? { inf: '', niv: 3, g: 1, stem: '' } : { b: '', niv: 2 };
      conj.verbs.unshift(v);
      filter.text = '';
      changed(); drawVerbs();
      var first = $('verbs').querySelector('input');
      if (first) first.focus();
    };
    drawVerbs();

    function drawVerbs() {
      var q = filter.text.trim().toLowerCase();
      var list = conj.verbs.map(function (v, i) { return { v: v, i: i }; })
        .filter(function (r) { return !q || String(r.v[key]).toLowerCase().indexOf(q) >= 0; });
      $('verbs').innerHTML = list.map(function (r) {
        var v = r.v;
        return '<article class="verb" data-i="' + r.i + '"><div class="verb-head"><strong>' + esc(v[key] || '(nouveau verbe)') + '</strong>' +
          '<span><button class="small" data-act="preview">Aperçu</button> <button class="small danger" data-act="del">✕ Supprimer</button></span></div>' +
          '<div class="verb-grid">' + fields.map(function (f) { return verbField(v, f); }).join('') + '</div>' +
          '<div class="preview" hidden></div></article>';
      }).join('') || '<p class="empty">Aucun verbe.</p>';
      $('verbs').querySelectorAll('.verb').forEach(function (el) {
        var v = conj.verbs[+el.dataset.i];
        el.querySelectorAll('[data-vf]').forEach(function (inp) {
          inp.addEventListener(inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input', function () {
            setVerbField(v, inp.dataset.vf, inp.dataset.type, inp);
            el.querySelector('.verb-head strong').textContent = v[key] || '(nouveau verbe)';
            var pv = el.querySelector('.preview');
            if (!pv.hidden) pv.innerHTML = preview(lang, v);
            changed(true);
          });
        });
        el.querySelector('[data-act="preview"]').onclick = function () {
          var pv = el.querySelector('.preview');
          pv.hidden = !pv.hidden;
          if (!pv.hidden) pv.innerHTML = preview(lang, v);
        };
        el.querySelector('[data-act="del"]').onclick = function () {
          if (!confirm('Supprimer le verbe « ' + (v[key] || '') + ' » ?')) return;
          conj.verbs.splice(+el.dataset.i, 1);
          changed(); drawVerbs(); renderSidebar();
        };
      });
    }
  }

  function verbField(v, f) {
    var k = f[0], label = f[1], type = f[2], val = v[k];
    var attrs = ' data-vf="' + k + '" data-type="' + type + '"';
    var input;
    if (type === 'bool') input = '<input type="checkbox"' + attrs + (val ? ' checked' : '') + '>';
    else if (type === 'niv') input = '<select' + attrs + '>' + [1, 2, 3].map(function (n) {
      return '<option value="' + n + '"' + ((val || 1) === n ? ' selected' : '') + '>' + ['', 'dès Débutant', 'dès Intermédiaire', 'dès Avancé'][n] + '</option>';
    }).join('') + '</select>';
    else if (type === 'group') input = '<select' + attrs + '>' + [1, 2, 3].map(function (n) {
      return '<option value="' + n + '"' + (val === n ? ' selected' : '') + '>' + n + (n === 1 ? 'er' : 'e') + ' groupe</option>';
    }).join('') + '</select>';
    else if (type === 'cg') input = '<select' + attrs + '><option value="">—</option><option value="c"' + (val === 'c' ? ' selected' : '') + '>-cer (ç)</option>' +
      '<option value="g"' + (val === 'g' ? ' selected' : '') + '>-ger (ge)</option></select>';
    else if (type === 'aux') input = '<select' + attrs + '><option value="">avoir</option><option value="etre"' + (val === 'etre' ? ' selected' : '') + '>être</option></select>';
    else input = '<input' + attrs + ' value="' + esc(Array.isArray(val) ? val.join(', ') : (val || '')) + '">';
    return '<label class="' + (type === 'list' ? 'wide ' : '') + (type === 'bool' ? 'check' : '') + '">' + esc(label) + input + '</label>';
  }
  function setVerbField(v, k, type, inp) {
    var val;
    if (type === 'bool') val = inp.checked;
    else if (type === 'niv' || type === 'group') val = +inp.value;
    else if (type === 'list') val = inp.value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    else val = inp.value.trim();
    if (val === '' || val === false || (Array.isArray(val) && !val.length)) delete v[k];
    else v[k] = val;
  }
  function preview(lang, v) {
    try {
      if (lang === 'fr') {
        if (!v.inf) return '<p class="empty">Écris d’abord l’infinitif.</p>';
        return '<table><tr>' + C.TENSES.map(function (t) {
          return '<td><b>' + esc(t.label) + '</b><br>' + [0, 1, 2, 3, 4, 5].map(function (p) {
            return esc(C.fullForm(p, 'm', t.id, C.conjugate(v, t.id, p, 'm')));
          }).join('<br>') + '</td>';
        }).join('') + '</tr></table>';
      }
      if (!v.b) return '<p class="empty">Write the base verb first.</p>';
      return '<table><tr>' + E.TENSES.map(function (t) {
        return '<td><b>' + esc(t.label) + '</b><br>' + E.SUBJECTS.map(function (s, p) {
          return esc(s + ' ' + E.conjugate(v, t.id, p));
        }).join('<br>') + '</td>';
      }).join('') + '</tr></table>';
    } catch (e) {
      return '<p class="error">Impossible de conjuguer ce verbe : il manque sans doute un champ (' + esc(e.message) + ').</p>';
    }
  }

  // ---------------------------------------------------------------- Niveaux
  function renderLevels(lang) {
    var conj = content.conjugaison[lang];
    var tenses = lang === 'fr' ? C.TENSES : E.TENSES;
    var html = '<section class="card"><div class="card-head"><h2>' + esc(conj.label) + ' — thème</h2></div><div class="grid props">' +
      field('Nom affiché', 'label', conj.label) + field('Description', 'description', conj.description) +
      field('Titre du panneau en jeu', 'panelTitle', conj.panelTitle) + '</div></section>';
    html += LEVELS.map(function (L) {
      var lv = conj.levels[L[0]];
      return '<section class="card level" data-level="' + L[0] + '"><div class="card-head"><h2>Niveau ' + L[1] + '</h2></div>' +
        '<div class="grid props">' +
        '<label>Nom affiché<input data-lf="label" value="' + esc(lv.label) + '"></label>' +
        '<label class="wide">Description<input data-lf="description" value="' + esc(lv.description) + '"></label>' +
        '<label>Vitesse de départ (1 = lent)<input type="number" min="1" max="15" data-lf="startLevel" value="' + esc(lv.startLevel) + '"></label>' +
        '<label>Verbes utilisés<select data-lf="niv">' + [1, 2, 3].map(function (n) {
          return '<option value="' + n + '"' + (lv.niv === n ? ' selected' : '') + '>' + ['', 'niveau 1 seulement', 'niveaux 1 et 2', 'tous les verbes'][n] + '</option>';
        }).join('') + '</select></label>' +
        '<label>Part de verbes difficiles (0 à 100 %)<input type="number" min="0" max="100" step="5" data-lf="irregularBias" value="' + Math.round((lv.irregularBias || 0) * 100) + '"></label>' +
        '</div><div class="tenses"><span>Temps proposés :</span>' + tenses.map(function (t) {
          return '<label class="check"><input type="checkbox" data-tense="' + t.id + '"' + (lv.tenses.indexOf(t.id) >= 0 ? ' checked' : '') + '>' + esc(t.label) + '</label>';
        }).join('') + '</div></section>';
    }).join('');
    $('main').innerHTML = html;
    bindProps(conj, function () { renderSidebar(); });
    document.querySelectorAll('.level').forEach(function (sec) {
      var lv = conj.levels[sec.dataset.level];
      sec.querySelectorAll('[data-lf]').forEach(function (inp) {
        inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', function () {
          var f = inp.dataset.lf;
          if (f === 'startLevel' || f === 'niv') lv[f] = Math.max(1, +inp.value || 1);
          else if (f === 'irregularBias') lv[f] = Math.min(100, Math.max(0, +inp.value || 0)) / 100;
          else lv[f] = inp.value;
          changed(true);
        });
      });
      sec.querySelectorAll('[data-tense]').forEach(function (cb) {
        cb.addEventListener('change', function () {
          var order = tenses.map(function (t) { return t.id; });
          lv.tenses = order.filter(function (id) {
            return id === cb.dataset.tense ? cb.checked : lv.tenses.indexOf(id) >= 0;
          });
          if (!lv.tenses.length) toast('Garde au moins un temps pour ce niveau.', 'error');
          changed(true);
        });
      });
    });
  }

  // ---------------------------------------------------------------- Outils communs
  function field(label, prop, val) {
    return '<label>' + esc(label) + '<input data-prop="' + prop + '" value="' + esc(val) + '"></label>';
  }
  function bindProps(obj, after) {
    document.querySelectorAll('[data-prop]').forEach(function (inp) {
      inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', function () {
        obj[inp.dataset.prop] = inp.type === 'number' ? +inp.value : inp.value;
        changed(true);
        if (after) after();
      });
    });
  }
  function changed(light) {
    renderStatus();
    if (!light) renderSidebar();
  }

  function render() {
    renderSidebar();
    renderStatus();
    if (view.kind === 'quiz') renderQuiz();
    else if (view.kind === 'conj-verbs') renderVerbs(view.id);
    else if (view.kind === 'conj-levels') renderLevels(view.id);
    $('main').scrollTop = 0;
  }

  // ---------------------------------------------------------------- Vérification avant enregistrement
  function checkAll() {
    var issues = [];
    content.quiz.forEach(function (t) {
      var n = 0;
      t.items.forEach(function (it) { if (itemProblems(it, t.type).length) n++; });
      if (n) issues.push(t.label + ' : ' + n + ' question(s) à corriger (encadrées en rouge).');
      [1, 2, 3, 4].forEach(function (l) {
        if (!t.items.some(function (it) { return it.lv === l; }) && t.items.length) issues.push(t.label + ' : aucune question au niveau ' + l + ' (les questions des autres niveaux seront utilisées).');
      });
    });
    ['fr', 'en'].forEach(function (lang) {
      var conj = content.conjugaison[lang];
      var key = lang === 'fr' ? 'inf' : 'b';
      conj.verbs.forEach(function (v) {
        if (!v[key]) { issues.push(conj.label + ' : un verbe n’a pas de nom.'); return; }
        try {
          (lang === 'fr' ? C.TENSES : E.TENSES).forEach(function (t) {
            for (var p = 0; p < 6; p++) {
              var f = lang === 'fr' ? C.conjugate(v, t.id, p, 'm') : E.conjugate(v, t.id, p);
              if (!f || /undefined/.test(f)) throw new Error(t.label);
            }
          });
        } catch (e) { issues.push(conj.label + ' : « ' + v[key] + ' » ne se conjugue pas correctement (' + e.message + ').'); }
      });
      LEVELS.forEach(function (L) {
        if (!conj.levels[L[0]].tenses.length) issues.push(conj.label + ' : le niveau ' + L[1] + ' n’a aucun temps.');
      });
    });
    return issues;
  }

  // ---------------------------------------------------------------- Enregistrer / importer
  function stamp() { content.updated = new Date().toISOString(); }

  function save() {
    var issues = checkAll();
    if (issues.length && !confirm('Points à vérifier :\n\n• ' + issues.slice(0, 12).join('\n• ') +
      (issues.length > 12 ? '\n… et ' + (issues.length - 12) + ' autre(s).' : '') + '\n\nEnregistrer quand même ?')) return;
    stamp();
    if (server) { saveToServer(); return; }
    try { Store.saveLocal(content); } catch (e) { toast('Copie dans le navigateur impossible : ' + e.message, 'error'); }
    VB.CONTENT_SOURCE = 'local';
    saved = JSON.stringify(content);
    renderStatus();
    writeFile();
  }

  // ---- Mode serveur : enregistre directement sur le Pi (data/contenu.js + sauvegarde automatique).
  function password() { try { return sessionStorage.getItem('mcl.mdp') || ''; } catch (e) { return ''; } }
  function saveToServer(retry) {
    fetch('api/contenu', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Mot-De-Passe': password() },
      body: JSON.stringify(content)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, body: j }; });
    }).then(function (r) {
      if (r.status === 401 && server.motDePasse && !retry) {
        return ask({ title: 'Mot de passe de l’éditeur', text: 'Celui choisi à l’installation du serveur.', input: { type: 'password' }, ok: 'Enregistrer' })
          .then(function (p) {
            if (p == null) return;
            try { sessionStorage.setItem('mcl.mdp', p); } catch (e) { /* rien */ }
            return saveToServer(true);
          });
      }
      if (r.status !== 200) {
        if (r.status === 401) try { sessionStorage.removeItem('mcl.mdp'); } catch (e) { /* rien */ }
        toast('Non enregistré : ' + ((r.body && r.body.erreur) || ('erreur ' + r.status)), 'error');
        return;
      }
      content.updated = r.body.updated;
      saved = JSON.stringify(content);
      try { Store.clearLocal(); } catch (e) { /* rien */ }
      renderStatus();
      toast('Enregistré sur le serveur ✓ — le jeu l’utilise dès la prochaine partie (ancienne version sauvegardée).', 'ok');
    }).catch(function (e) { toast('Serveur injoignable : ' + e.message, 'error'); });
  }
  function restoreBackup() {
    fetch('api/sauvegardes').then(function (r) { return r.json(); }).then(function (list) {
      if (!list.length) { toast('Aucune sauvegarde pour l’instant (une est créée à chaque enregistrement).'); return; }
      var choices = list.slice(0, 20).map(function (b) {
        var m = b.nom.match(/(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})/);
        return { label: m[3] + '/' + m[2] + '/' + m[1] + ' à ' + m[4] + 'h' + m[5], value: b };
      });
      return ask({ title: 'Recharger une sauvegarde', text: 'Chaque sauvegarde est la version d’AVANT un enregistrement (la plus récente en premier).', choices: choices })
        .then(function (b) { if (b) return loadBackup(b); });
    }).catch(function (e) { toast('Sauvegardes inaccessibles : ' + e.message, 'error'); });
  }
  function loadBackup(b) {
    return fetch('api/sauvegardes/' + b.nom).then(function (r) { return r.json(); }).then(function (obj) {
      content = obj; syncGlobals(); render();
      renderStatus();
      toast('Sauvegarde chargée dans l’éditeur. Clique sur Enregistrer pour la remettre en service.', 'ok');
    }).catch(function (e) { toast('Sauvegarde illisible : ' + e.message, 'error'); });
  }

  function writeFile() {
    var text = window.MCLSerialize(content);
    if (window.showSaveFilePicker) {
      var getHandle = fileHandle ? Promise.resolve(fileHandle) : window.showSaveFilePicker({
        suggestedName: 'contenu.js',
        types: [{ description: 'Contenu du jeu', accept: { 'text/javascript': ['.js'] } }]
      });
      getHandle.then(function (h) {
        fileHandle = h;
        return h.createWritable().then(function (w) { return w.write(text).then(function () { return w.close(); }); });
      }).then(function () {
        toast('Enregistré ✓ — dans ce navigateur et dans le fichier « ' + fileHandle.name + ' ».', 'ok');
      }).catch(function (e) {
        if (e && e.name === 'AbortError') toast('Enregistré dans ce navigateur ✓ (le jeu l’utilise sur cet appareil). Fichier non écrit.', 'ok');
        else { toast('Écriture du fichier impossible, téléchargement à la place.', 'error'); download(text); }
      });
    } else {
      download(text);
      toast('Enregistré dans ce navigateur ✓. Fichier téléchargé : remplace data/contenu.js par celui-ci.', 'ok');
    }
  }
  function download(text) {
    var blob = new Blob([text || window.MCLSerialize(content)], { type: 'text/javascript' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'contenu.js';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  function parseContent(text) {
    var start = text.indexOf('{'), end = text.lastIndexOf('}');
    if (start < 0 || end < start) throw new Error('aucun contenu trouvé');
    var obj = JSON.parse(text.slice(start, end + 1));
    if (!obj.conjugaison || !obj.conjugaison.fr || !obj.conjugaison.en || !Array.isArray(obj.quiz)) throw new Error('format inconnu');
    return obj;
  }
  function importFile(file) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var obj = parseContent(String(r.result));
        if (dirty() && !confirm('Remplacer le contenu affiché par celui du fichier importé ?')) return;
        content = obj; syncGlobals();
        view = { kind: 'quiz', id: content.quiz.length ? content.quiz[0].id : null };
        if (!view.id) view = { kind: 'conj-verbs', id: 'fr' };
        render();
        toast('Fichier importé. Vérifie puis clique sur Enregistrer.', 'ok');
      } catch (e) { toast('Import impossible : ' + e.message, 'error'); }
    };
    r.readAsText(file, 'utf-8');
  }

  // ---------------------------------------------------------------- Boutons
  $('btn-save').onclick = save;
  $('btn-download').onclick = function () { download(); toast('contenu.js téléchargé. Pour l’utiliser, remplace le fichier data/contenu.js du jeu.'); };
  $('btn-import').onclick = function () { $('file-import').click(); };
  $('file-import').onchange = function () { if (this.files[0]) importFile(this.files[0]); this.value = ''; };
  $('btn-more').onclick = function (e) { e.stopPropagation(); $('menu-more').hidden = !$('menu-more').hidden; };
  document.addEventListener('click', function () { $('menu-more').hidden = true; });
  $('btn-revert').onclick = function () {
    if (!dirty()) { toast('Rien à annuler.'); return; }
    if (!confirm('Annuler toutes les modifications depuis le dernier enregistrement ?')) return;
    content = JSON.parse(saved); syncGlobals(); render();
  };
  $('btn-reset').onclick = function () {
    if (!confirm('Oublier la copie enregistrée dans ce navigateur et revenir au fichier data/contenu.js ?')) return;
    Store.clearLocal();
    content = clone(Store.file); syncGlobals();
    saved = JSON.stringify(content); VB.CONTENT_SOURCE = 'file';
    render(); toast('Contenu du fichier rechargé.');
  };
  $('btn-help').onclick = function () {
    alert('Comment ça marche\n\n' +
      '• Choisis une rubrique à gauche, modifie les champs : tout est pris en compte immédiatement dans l’éditeur.\n' +
      '• « Enregistrer » garde ton travail dans ce navigateur (le jeu l’utilise tout de suite sur cet appareil) et écrit le fichier data/contenu.js. ' +
      'La première fois, choisis le fichier data/contenu.js dans le dossier du jeu.\n' +
      '• Pour passer le contenu du PC au Raspberry Pi : « Télécharger contenu.js », copie-le dans le dossier data/ du jeu sur le Pi (ou fais un commit et git pull).\n' +
      '• « Importer… » recharge un fichier contenu.js (sauvegarde, autre appareil).\n' +
      '• Les questions encadrées en rouge ont un problème (réponse trop longue, réponses identiques…).');
  };
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
  });
  window.addEventListener('beforeunload', function (e) {
    if (dirty()) { e.preventDefault(); e.returnValue = ''; }
  });

  $('btn-backups').onclick = restoreBackup;

  render();
  // Ouvert depuis le serveur du Pi ? Alors on enregistre directement dessus.
  if (location.protocol.indexOf('http') === 0) {
    fetch('api/statut').then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
      if (!s || !s.serveur) return;
      server = s;
      document.body.classList.add('server-mode');
      if (VB.CONTENT_SOURCE === 'local') {
        // Le serveur fait foi : on recharge son contenu (une ancienne copie du navigateur ne doit pas le masquer).
        return fetch('api/contenu').then(function (r) { return r.json(); }).then(function (c) {
          Store.clearLocal(); VB.CONTENT_SOURCE = 'file';
          content = c; saved = JSON.stringify(c); syncGlobals(); render();
        });
      }
      renderStatus();
    }).catch(function () { /* pas de serveur : mode fichier */ });
  }
})();
