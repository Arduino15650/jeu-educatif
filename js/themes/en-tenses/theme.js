/*
 * M Chute Libre — theme "Verb tenses" (English).
 * A small English conjugation engine: 12 tenses, regular and irregular verbs.
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});

  // Verbs and levels: see data/contenu.js (conjugaison.en), editable with the editor.
  // b: base, p: past, pp: past participle (irregular verbs), dbl: double the last consonant (-ing, -ed),
  // s: 3rd person singular when it is irregular, irr: irregular verb, niv: first level where the verb appears.
  var DATA = VB.CONTENT.conjugaison.en;
  var VERBS = DATA.verbs;
  var SUBJECTS = ['I', 'you', 'he', 'she', 'we', 'they'];
  function third(p) { return p === 2 || p === 3; }
  var VOWEL = /[aeiou]/;

  function sForm(v) {
    if (v.s) return v.s;
    var b = v.b;
    if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ies';
    if (/(s|x|z|ch|sh|o)$/.test(b)) return b + 'es';
    return b + 's';
  }
  function ingForm(v) {
    var b = v.b;
    if (b === 'be') return 'being';
    if (/ie$/.test(b)) return b.slice(0, -2) + 'ying';
    if ((/[^aeiouy]e$/.test(b) || /ue$/.test(b)) && b !== 'be') return b.slice(0, -1) + 'ing'; // argue → arguing
    if (v.dbl) return b + b.charAt(b.length - 1) + 'ing';
    return b + 'ing';
  }
  function edForm(v) {
    var b = v.b;
    if (/e$/.test(b)) return b + 'd';
    if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ied';
    if (v.dbl) return b + b.charAt(b.length - 1) + 'ed';
    return b + 'ed';
  }
  function past(v, p) {
    if (v.b === 'be') return (p === 0 || third(p)) ? 'was' : 'were';
    return v.p || edForm(v);
  }
  function pp(v) { return v.pp || edForm(v); }
  function bePres(p) { return p === 0 ? 'am' : third(p) ? 'is' : 'are'; }
  function bePast(p) { return (p === 0 || third(p)) ? 'was' : 'were'; }
  function have(p) { return third(p) ? 'has' : 'have'; }
  function presSimple(v, p) {
    if (v.b === 'be') return bePres(p);
    return third(p) ? sForm(v) : v.b;
  }

  var TENSES = [
    { id: 'presentSimple', label: 'present simple', f: presSimple },
    { id: 'presentContinuous', label: 'present continuous', f: function (v, p) { return bePres(p) + ' ' + ingForm(v); } },
    { id: 'pastSimple', label: 'past simple', f: past },
    { id: 'pastContinuous', label: 'past continuous', f: function (v, p) { return bePast(p) + ' ' + ingForm(v); } },
    { id: 'presentPerfect', label: 'present perfect', f: function (v, p) { return have(p) + ' ' + pp(v); } },
    { id: 'presentPerfectContinuous', label: 'present perfect continuous', f: function (v, p) { return have(p) + ' been ' + ingForm(v); } },
    { id: 'pastPerfect', label: 'past perfect', f: function (v) { return 'had ' + pp(v); } },
    { id: 'futureWill', label: 'future (will)', f: function (v) { return 'will ' + v.b; } },
    { id: 'goingTo', label: 'future (going to)', f: function (v, p) { return bePres(p) + ' going to ' + v.b; } },
    { id: 'conditional', label: 'conditional', f: function (v) { return 'would ' + v.b; } },
    { id: 'futurePerfect', label: 'future perfect', f: function (v) { return 'will have ' + pp(v); } },
    { id: 'conditionalPerfect', label: 'conditional perfect', f: function (v) { return 'would have ' + pp(v); } }
  ];
  var BY_ID = {};
  TENSES.forEach(function (t) { BY_ID[t.id] = t; });
  function conjugate(v, tenseId, p) { return BY_ID[tenseId].f(v, p); }

  var LEVELS = DATA.levels;

  // ---------- Plausible mistakes ----------
  function mistakes(v, tenseId, p) {
    var out = [];
    var wrongBe = ['am', 'is', 'are'].filter(function (x) { return x !== bePres(p); });
    var wrongHave = third(p) ? 'have' : 'has';
    var badEd = v.b + 'ed';
    var badIng = v.b + 'ing';
    switch (tenseId) {
      case 'presentSimple':
        if (v.b === 'be') { out = out.concat(wrongBe, ['be']); break; }
        out.push(third(p) ? v.b : sForm(v));
        out.push(v.b + 's', badEd, v.b === 'have' ? 'haves' : v.b + 'es');
        break;
      case 'presentContinuous':
        out.push(wrongBe[0] + ' ' + ingForm(v), bePres(p) + ' ' + badIng, ingForm(v), bePres(p) + ' ' + v.b);
        break;
      case 'pastSimple':
        if (v.b === 'be') { out.push(bePast(p) === 'was' ? 'were' : 'was', 'been', 'is'); break; }
        out.push(badEd, v.pp && v.pp !== past(v, p) ? v.pp : v.b + 'd', v.b, presSimple(v, p));
        if (!v.irr) out.push(v.b + 'ed', v.b.replace(/y$/, 'ied'));
        break;
      case 'pastContinuous':
        out.push((bePast(p) === 'was' ? 'were' : 'was') + ' ' + ingForm(v), bePast(p) + ' ' + badIng, bePres(p) + ' ' + ingForm(v), bePast(p) + ' ' + past(v, p));
        break;
      case 'presentPerfect':
        out.push(have(p) + ' ' + past(v, p), wrongHave + ' ' + pp(v), have(p) + ' ' + badEd, have(p) + ' ' + v.b, 'had ' + pp(v));
        break;
      case 'presentPerfectContinuous':
        out.push(have(p) + ' been ' + v.b, wrongHave + ' been ' + ingForm(v), have(p) + ' being ' + ingForm(v), 'had been ' + ingForm(v));
        break;
      case 'pastPerfect':
        out.push('had ' + past(v, p), have(p) + ' ' + pp(v), 'had ' + badEd, 'had ' + v.b);
        break;
      case 'futureWill':
        out.push('will ' + presSimple(v, 2), 'will to ' + v.b, 'will ' + ingForm(v), 'would ' + v.b);
        break;
      case 'goingTo':
        out.push(wrongBe[0] + ' going to ' + v.b, bePres(p) + ' going ' + v.b, 'going to ' + v.b, bePres(p) + ' going to ' + presSimple(v, 2));
        break;
      case 'conditional':
        out.push('would ' + past(v, p), 'would to ' + v.b, 'will ' + v.b, 'would ' + presSimple(v, 2));
        break;
      case 'futurePerfect':
        out.push('will have ' + past(v, p), 'will has ' + pp(v), 'would have ' + pp(v), 'will had ' + pp(v));
        break;
      case 'conditionalPerfect':
        out.push('would have ' + past(v, p), 'would has ' + pp(v), 'would had ' + pp(v), 'will have ' + pp(v));
        break;
    }
    return out;
  }

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function buildChoices(v, tenseId, p, correct) {
    var seen = {}; seen[correct] = true;
    var wrong = [];
    function add(x) { if (x && !seen[x] && x.length <= 20) { seen[x] = true; wrong.push(x); } }
    shuffle(mistakes(v, tenseId, p)).forEach(add);
    // Fallback: the same verb in other tenses.
    shuffle(TENSES.slice()).forEach(function (t) { add(t.f(v, p)); });
    var choices = shuffle([correct].concat(wrong.slice(0, 3)));
    return { choices: choices, correctIndex: choices.indexOf(correct) };
  }

  // ---------- Explanations ----------
  function forms(v) { return v.b + ' – ' + (v.b === 'be' ? 'was/were' : past(v, 0)) + ' – ' + pp(v); }
  function explain(v, tenseId, p, correct) {
    var s = SUBJECTS[p], L = [];
    var irregular = v.irr && v.b !== 'be';
    switch (tenseId) {
      case 'presentSimple':
        if (v.b === 'be') { L.push('Be in the present: I am, he/she is, you/we/they are.'); break; }
        L.push('Present simple: base form, with -s for he / she / it.');
        if (third(p)) {
          if (v.s) L.push('Irregular: ' + v.b + ' → ' + v.s + '.');
          else if (/ies$/.test(correct)) L.push('Consonant + y → -ies: ' + correct + '.');
          else if (/es$/.test(correct)) L.push('After -s, -x, -z, -ch, -sh and -o, add -es: ' + correct + '.');
        } else L.push('No -s with ' + s + '.');
        break;
      case 'presentContinuous':
        L.push('Present continuous: am / is / are + verb-ing (an action happening now).');
        break;
      case 'pastSimple':
        if (v.b === 'be') { L.push('Be in the past: I / he / she was; you / we / they were.'); break; }
        if (irregular) L.push('Past simple of an irregular verb: learn it by heart (' + forms(v) + ').');
        else L.push('Past simple of a regular verb: verb + -ed.');
        break;
      case 'pastContinuous':
        L.push('Past continuous: was / were + verb-ing (an action in progress in the past).');
        L.push('I / he / she → was; you / we / they → were.');
        break;
      case 'presentPerfect':
        L.push('Present perfect: have / has + past participle.');
        L.push('Use has with he / she / it, have with the other subjects.');
        break;
      case 'presentPerfectContinuous':
        L.push('Present perfect continuous: have / has + been + verb-ing (an action that started in the past and is still going on).');
        break;
      case 'pastPerfect':
        L.push('Past perfect: had + past participle, for every subject (an action before another past action).');
        break;
      case 'futureWill':
        L.push('Future with will: will + base form, for every subject (no -s, no to).');
        break;
      case 'goingTo':
        L.push('Future with going to: am / is / are + going to + base form (a plan or something we can see coming).');
        break;
      case 'conditional':
        L.push('Conditional: would + base form, for every subject (no -s, no to).');
        break;
      case 'futurePerfect':
        L.push('Future perfect: will have + past participle (an action finished before a moment in the future).');
        break;
      case 'conditionalPerfect':
        L.push('Conditional perfect: would have + past participle (something that did not happen).');
        break;
    }
    if (/Continuous/.test(tenseId)) {
      if (/ying$/.test(ingForm(v)) && /ie$/.test(v.b)) L.push('-ie becomes -ying: ' + ingForm(v) + '.');
      else if (v.dbl) L.push('Short verb ending in consonant-vowel-consonant: double the last letter (' + ingForm(v) + ').');
      else if ((/[^aeiouy]e$/.test(v.b) || /ue$/.test(v.b)) && v.b !== 'be') L.push('Drop the final e before -ing: ' + ingForm(v) + '.');
    }
    if (['presentPerfect', 'pastPerfect', 'futurePerfect', 'conditionalPerfect'].indexOf(tenseId) >= 0) {
      if (v.irr) L.push('Irregular verb: ' + forms(v) + '. The past participle is ' + pp(v) + '.');
      else L.push('Regular verb: past participle = verb + -ed (' + pp(v) + ').');
    }
    if (tenseId === 'pastSimple' && !v.irr && /ied$|([^aeiou])\1ed$/.test(correct)) {
      if (/ied$/.test(correct)) L.push('Consonant + y → -ied: ' + correct + '.');
      else L.push('Double the last consonant: ' + correct + '.');
    }
    return L;
  }

  function createGenerator(options) {
    var level = LEVELS[(options && options.level) || 'debutant'] || LEVELS.debutant;
    var pool = VERBS.filter(function (v) { return (v.niv || 1) <= (level.niv || 3); });
    if (!pool.length) pool = VERBS;
    var hard = pool.filter(function (v) { return v.irr || v.dbl || /y$/.test(v.b); });
    var recent = [];
    function next() {
      var v, tenseId, p, key, correct, tries = 0;
      do {
        v = level.irregularBias && hard.length && Math.random() < level.irregularBias ? pick(hard) : pick(pool);
        tenseId = pick(level.tenses && level.tenses.length ? level.tenses : ['presentSimple']);
        p = Math.floor(Math.random() * SUBJECTS.length);
        key = v.b + '|' + tenseId + '|' + p;
        correct = conjugate(v, tenseId, p);
      } while ((recent.indexOf(key) >= 0 || correct.length > 20) && ++tries < 30);
      recent.push(key);
      if (recent.length > 12) recent.shift();
      var c = buildChoices(v, tenseId, p, correct);
      var subj = SUBJECTS[p];
      return {
        prompt: [
          { label: 'Subject', text: subj },
          { label: 'Verb', text: 'to ' + v.b },
          { label: 'Tense', text: BY_ID[tenseId].label }
        ],
        choices: c.choices,
        correctIndex: c.correctIndex,
        answer: correct,
        solution: cap(subj) + ' ' + correct,
        explanation: explain(v, tenseId, p, correct),
        format: function (form) { return cap(subj) + ' ' + form; },
        meta: { verb: v.b, tense: tenseId, person: p }
      };
    }
    return { next: next };
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  VB.Themes.register({
    id: 'en-tenses', lang: 'en', order: 1,
    label: DATA.label, description: DATA.description,
    panelTitle: DATA.panelTitle,
    available: true,
    levels: Object.keys(LEVELS).map(function (id) {
      var l = LEVELS[id];
      return { id: id, label: l.label, description: l.description, startLevel: l.startLevel };
    }),
    createGenerator: createGenerator
  });

  VB.EnConj = { VERBS: VERBS, sForm: sForm, ingForm: ingForm, edForm: edForm, TENSES: TENSES, conjugate: conjugate, SUBJECTS: SUBJECTS, find: function (b) {
    for (var i = 0; i < VERBS.length; i++) if (VERBS[i].b === b) return VERBS[i];
    return null;
  } };
})(typeof window !== 'undefined' ? window : globalThis);
