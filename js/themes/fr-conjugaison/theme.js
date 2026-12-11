/*
 * Mots Chute Libre — thème « Conjugaison » (français).
 * Génère les questions (sujet + verbe + temps), les fausses réponses plausibles
 * et l'explication de la règle affichée dans l'écran de révision.
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});
  var C = VB.FrConj;

  var TENSE_DISPLAY = {
    present: "présent de l'indicatif",
    imparfait: 'imparfait',
    passeSimple: 'passé simple',
    futur: 'futur simple',
    conditionnel: 'conditionnel présent',
    subjonctif: 'subjonctif présent',
    passeCompose: 'passé composé',
    plusQueParfait: 'plus-que-parfait',
    futurAnterieur: 'futur antérieur',
    conditionnelPasse: 'conditionnel passé',
    subjonctifPasse: 'subjonctif passé'
  };

  var AUX_TENSE = {
    present: 'au présent',
    imparfait: 'à l’imparfait',
    futur: 'au futur simple',
    conditionnel: 'au conditionnel présent',
    subjonctif: 'au subjonctif présent'
  };

  // Verbes par palier : chaque niveau reprend ceux du niveau précédent.
  var VERBS_BASE = ['parler', 'chanter', 'aimer', 'jouer', 'travailler', 'arriver', 'tomber', 'rester', 'entrer',
    'finir', 'choisir', 'réussir', 'grandir', 'réfléchir', 'obéir', 'être', 'avoir', 'aller', 'faire'];
  var VERBS_MID = VERBS_BASE.concat(['manger', 'voyager', 'nager', 'commencer', 'lancer', 'étudier', 'oublier',
    'dire', 'pouvoir', 'vouloir', 'savoir', 'devoir', 'venir', 'prendre', 'mettre', 'voir', 'partir', 'sortir',
    'dormir', 'lire', 'écrire']);
  var ALL_TENSES = C.TENSES.map(function (t) { return t.id; });

  // Niveaux de difficulté : temps, verbes, personnes, et vitesse de départ (startLevel).
  var LEVELS = {
    debutant: {
      label: 'Débutant',
      description: 'Présent, imparfait, futur, passé composé · verbes courants',
      tenses: ['present', 'imparfait', 'futur', 'passeCompose'],
      verbs: VERBS_BASE,
      persons: {},
      startLevel: 1
    },
    intermediaire: {
      label: 'Intermédiaire',
      description: '+ conditionnel, plus-que-parfait, passé simple (il/ils) · -cer, -ger, -ier, irréguliers fréquents',
      tenses: ['present', 'imparfait', 'futur', 'passeCompose', 'conditionnel', 'plusQueParfait', 'passeSimple'],
      verbs: VERBS_MID,
      persons: { passeSimple: [2, 5] },
      startLevel: 2
    },
    avance: {
      label: 'Avancé',
      description: '+ subjonctif présent, futur antérieur, passé simple à toutes les personnes · tous les verbes',
      tenses: ['present', 'imparfait', 'futur', 'passeCompose', 'conditionnel', 'plusQueParfait', 'passeSimple',
        'subjonctif', 'futurAnterieur'],
      verbs: null,
      persons: {},
      startLevel: 3
    },
    expert: {
      label: 'Expert',
      description: 'Les 11 temps, surtout des verbes irréguliers · départ rapide',
      tenses: ALL_TENSES,
      verbs: null,
      irregularBias: 0.7,
      persons: {},
      startLevel: 5
    }
  };

  // Temps que l'on confond souvent avec le temps demandé.
  var CONFUSIONS = {
    present: ['subjonctif', 'imparfait', 'passeSimple'],
    imparfait: ['conditionnel', 'passeSimple', 'present'],
    passeSimple: ['imparfait', 'present'],
    futur: ['conditionnel', 'present'],
    conditionnel: ['futur', 'imparfait'],
    subjonctif: ['present', 'imparfait'],
    passeCompose: ['plusQueParfait', 'futurAnterieur'],
    plusQueParfait: ['passeCompose', 'conditionnelPasse'],
    futurAnterieur: ['conditionnelPasse', 'passeCompose'],
    conditionnelPasse: ['futurAnterieur', 'plusQueParfait'],
    subjonctifPasse: ['passeCompose', 'futurAnterieur']
  };

  function rand(n) { return Math.floor(Math.random() * n); }
  function pick(arr) { return arr[rand(arr.length)]; }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = rand(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // ---------- Fausses réponses ----------

  function errorForms(v, tenseId, p, gender, correct) {
    var out = [];
    var t = C.TENSE_BY_ID[tenseId];

    // Oubli de la cédille / du e après g.
    if (/ç/.test(correct)) out.push(correct.replace(/ç/g, 'c'));
    if (v.cg === 'g' && /ge[aâoô]/.test(correct)) out.push(correct.replace(/ge([aâoô])/g, 'g$1'));
    // Oubli du double i (nous étudiions) ou du i après y (nous voyions).
    if (/iions|iiez/.test(correct)) out.push(correct.replace('iions', 'ions').replace('iiez', 'iez'));
    if (/yions|yiez/.test(correct) && tenseId !== 'present') out.push(correct.replace('yions', 'yons').replace('yiez', 'yez'));
    // Erreur classique : « que nous soyions », « que nous ayions ».
    if (tenseId === 'subjonctif' && /y(ons|ez)$/.test(correct)) out.push(correct.replace(/y(ons|ez)$/, 'yi$1'));

    // Futur / conditionnel « régularisés » à partir de l'infinitif (je voirai, j'allerai…).
    if (tenseId === 'futur' || tenseId === 'conditionnel') {
      var regStem = /re$/.test(v.inf) ? v.inf.slice(0, -1) : v.inf;
      var ends = tenseId === 'futur' ? C.END.futur : C.END.imparfait;
      out.push(regStem + ends[p]);
      if (v.strong) out.push(v.inf + ends[p]); // j'appelerai
    }

    // Terminaisons -s / -t / -d confondues (je prend, il finis…).
    if (tenseId === 'present' || tenseId === 'passeSimple') {
      if ((p === 0 || p === 1) && /s$/.test(correct)) out.push(correct.slice(0, -1) + 't', correct.slice(0, -1));
      if (p === 2 && /[td]$/.test(correct)) out.push(correct + 's', correct.slice(0, -1) + 's');
      if (p === 0 && /e$/.test(correct)) out.push(correct + 's');
    }

    // Passé simple « en -a » appliqué à un verbe qui ne l'est pas (il prena, ils prenèrent).
    if (tenseId === 'passeSimple' && C.psSpec(v)[1] !== 'a') {
      out.push(C.join(v, C.imparfaitStem(v), C.END.ps.a[p]));
    }
    if (tenseId === 'passeSimple' && C.psSpec(v)[1] === 'a') {
      out.push(C.join(v, C.psSpec(v)[0], C.END.ps.i[p])); // il parlit
    }

    // Subjonctif construit sur un mauvais radical (que je fais, que nous allions → aillions).
    if (tenseId === 'subjonctif') {
      var st = C.subjStems(v);
      if (!v.subj && st[0] !== st[1]) {
        out.push(C.join(v, p === 3 || p === 4 ? st[0] : st[1], C.END.subjonctif[p]));
      }
    }

    // Temps composés : auxiliaire, accord, participe passé.
    if (t.aux) {
      var parts = correct.split(' ');
      var aux = parts[0], pp = parts[1];
      var basePP = C.participle(v);
      var otherAux = C.conjugate(v.aux === 'etre' ? 'avoir' : 'être', t.aux, p);
      if (v.aux === 'etre') {
        out.push(otherAux + ' ' + basePP); // il a allé
        ['m', 'f'].forEach(function (g) {
          out.push(aux + ' ' + agreeSimple(basePP, p >= 3, g));
          out.push(aux + ' ' + agreeSimple(basePP, p < 3, g));
        });
      } else {
        out.push(otherAux + ' ' + basePP);
        if (p >= 3) out.push(aux + ' ' + basePP + 's'); // ils ont finis
      }
      ppErrors(basePP).forEach(function (bad) {
        out.push(aux + ' ' + bad); // ils sont rester, il a finit
      });
      if (pp !== basePP && v.aux !== 'etre') out.push(aux + ' ' + basePP);
    }
    return out;
  }

  function agreeSimple(pp, plural, gender) {
    var out = pp;
    if (gender === 'f') out += 'e';
    if (plural && !/s$/.test(out)) out += 's';
    return out;
  }

  // Participes passés fautifs fréquents : a finit, a manger, a prit, a écri, a voulut, a du…
  function ppErrors(pp) {
    var out = [];
    if (/é$/.test(pp)) out.push(pp.slice(0, -1) + 'er');
    if (/i$/.test(pp)) out.push(pp + 't', pp + 's');
    if (/is$/.test(pp)) out.push(pp.slice(0, -1) + 't', pp.slice(0, -1));
    if (/it$/.test(pp)) out.push(pp.slice(0, -1), pp.slice(0, -1) + 's');
    if (/u$/.test(pp)) out.push(pp + 't', pp + 's');
    if (pp === 'dû') out.push('du', 'dut');
    if (/ert$/.test(pp)) out.push(pp.replace(/ert$/, 'ri'));
    if (/ort$/.test(pp)) out.push(pp.replace(/ort$/, 'ouru'));
    if (/eint$/.test(pp) || /aint$/.test(pp)) out.push(pp.slice(0, -1) + 's', pp.replace(/n?t$/, 'gnu'));
    return out;
  }

  function buildChoices(v, tenseId, p, gender, correct) {
    var t = C.TENSE_BY_ID[tenseId];
    var errors = shuffle(errorForms(v, tenseId, p, gender, correct));
    var tenses = shuffle((CONFUSIONS[tenseId] || []).map(function (tid) { return C.conjugate(v, tid, p, gender); }));
    var personsAllowed = (t.aux && v.aux === 'etre') ? [2, 5] : [0, 1, 2, 3, 4, 5];
    var persons = shuffle(personsAllowed.filter(function (q) { return q !== p; })
      .map(function (q) { return C.conjugate(v, tenseId, q, gender); }));

    var chosen = [];
    function take(list) {
      for (var i = 0; i < list.length; i++) {
        var f = list[i];
        if (f && f !== correct && chosen.indexOf(f) < 0 && f.indexOf('undefined') < 0) { chosen.push(f); return true; }
      }
      return false;
    }
    take(errors); take(tenses); take(persons);
    var pool = shuffle(errors.concat(tenses, persons));
    while (chosen.length < 3 && take(pool)) { /* complète */ }
    // Filet de sécurité : la même personne, le même temps, un autre verbe du même groupe.
    var guard = 0;
    while (chosen.length < 3 && guard++ < 50) {
      var other = pick(VB.FR_VERBS.filter(function (w) { return w.g === v.g && w !== v; }));
      take([C.conjugate(other, tenseId, p, gender)]);
    }
    var choices = shuffle(chosen.concat([correct]));
    return { choices: choices, correctIndex: choices.indexOf(correct) };
  }

  // ---------- Explications ----------

  function principal(v) {
    var pr = C.present(v);
    return C.fullForm(0, 'm', 'present', pr[0]) + ', nous ' + pr[3] + ', ils ' + pr[5];
  }

  function explain(v, tenseId, p, gender, correct) {
    var t = C.TENSE_BY_ID[tenseId];
    var lines = [];
    var inf = '« ' + v.inf + ' »';

    if (t.aux) {
      var auxInf = v.aux === 'etre' ? 'être' : 'avoir';
      lines.push(cap(TENSE_DISPLAY[tenseId]) + ' : auxiliaire ' + auxInf + ' ' + AUX_TENSE[t.aux] +
        ' + participe passé (' + C.participle(v) + ').');
      if (v.aux === 'etre') {
        lines.push(cap(inf) + " se conjugue avec l'auxiliaire être : le participe passé s'accorde avec le sujet (" +
          C.fullForm(p, gender, tenseId, correct) + ').');
      } else {
        lines.push("Avec avoir, le participe passé ne s'accorde pas avec le sujet.");
      }
      var pp = C.participle(v);
      if (/[st]$/.test(pp)) {
        lines.push('Astuce : mets le participe au féminin pour entendre la lettre finale (' + pp + 'e → ' + pp + ').');
      } else if (/i$/.test(pp) && v.g !== 1) {
        lines.push('Astuce : au féminin on dit « ' + pp + 'e », donc pas de -s ni de -t : ' + pp + '.');
      } else if (v.g === 1) {
        lines.push('Astuce : remplace par « vendu » (et non « vendre ») : on dit « il a vendu », donc participe en -é, pas l’infinitif en -er.');
      }
      return lines;
    }

    switch (tenseId) {
      case 'present':
        if (v.g === 1) lines.push('Présent, 1er groupe (-er) : radical + -e, -es, -e, -ons, -ez, -ent.');
        else if (v.g === 2) lines.push('Présent, 2e groupe (nous -issons) : -is, -is, -it, -issons, -issez, -issent.');
        else lines.push('Présent, 3e groupe : souvent -s, -s, -t (ou -d), -ons, -ez, -ent, et le radical peut changer.');
        if (v.g === 3 || v.strong) lines.push('À retenir pour ' + inf + ' : ' + principal(v) + '.');
        break;
      case 'imparfait':
        if (v.inf === 'être') lines.push('Imparfait : seule exception, être prend le radical ét- (j’étais, nous étions).');
        else lines.push('Imparfait : radical de « nous » au présent (nous ' + C.present(v)[3] + ') + -ais, -ais, -ait, -ions, -iez, -aient.');
        break;
      case 'passeSimple':
        var ps = C.psSpec(v);
        var e = C.END.ps[ps[1]];
        var typeLabel = { a: 'en -a (verbes en -er et aller)', i: 'en -i', u: 'en -u', 'in': 'en -in (venir, tenir et leurs dérivés)' }[ps[1]];
        lines.push('Passé simple ' + typeLabel + ' : -' + e.join(', -') + '.');
        if (v.g === 3) lines.push('Radical de ' + inf + ' au passé simple : ' + ps[0] + '- (il ' + C.conjugate(v, 'passeSimple', 2) + ').');
        if (p <= 1) lines.push('Ne pas confondre avec l’imparfait : je ' + C.conjugate(v, 'passeSimple', 0) + ' (passé simple) / ' +
          C.fullForm(0, 'm', 'imparfait', C.conjugate(v, 'imparfait', 0)) + ' (imparfait).');
        break;
      case 'futur':
        lines.push('Futur simple : infinitif (ou radical irrégulier) + -ai, -as, -a, -ons, -ez, -ont.');
        futurNotes(v, lines);
        if (p === 0) lines.push('Je + futur → -ai (je ' + C.futurStem(v) + 'ai) ; je + conditionnel → -ais (je ' + C.futurStem(v) + 'ais).');
        break;
      case 'conditionnel':
        lines.push('Conditionnel présent : radical du futur (' + C.futurStem(v) + '-) + terminaisons de l’imparfait -ais, -ais, -ait, -ions, -iez, -aient.');
        futurNotes(v, lines);
        if (p === 0) lines.push('Je + conditionnel → -ais ; je + futur → -ai.');
        break;
      case 'subjonctif':
        if (v.subj) {
          lines.push('Subjonctif présent : ' + inf + ' est entièrement irrégulier : ' +
            [C.fullForm(0, 'm', 'subjonctif', v.subj[0]), C.fullForm(2, 'm', 'subjonctif', v.subj[2]),
              C.fullForm(3, 'm', 'subjonctif', v.subj[3])].join(', ') + '.');
          lines.push('Pas de i après le y : que nous ' + v.subj[3] + ', que vous ' + v.subj[4] + '.');
        } else {
          var st = C.subjStems(v);
          if (v.subj1) {
            lines.push('Subjonctif présent : -e, -es, -e, -ions, -iez, -ent sur un radical irrégulier : ' + st[0] + '-' +
              (st[1] !== st[0] ? ' (nous et vous : ' + st[1] + '-)' : '') + '.');
          } else {
            lines.push('Subjonctif présent : radical de « ils » au présent (ils ' + C.present(v)[5] + ') + -e, -es, -e, -ions, -iez, -ent.');
            if (st[0] !== st[1]) lines.push('Nous et vous prennent le radical de l’imparfait : ' + st[1] + '- (que nous ' + C.conjugate(v, 'subjonctif', 3) + ').');
          }
        }
        break;
    }
    if (/ç/.test(correct)) lines.push('Verbe en -cer : le c prend une cédille devant a et o pour garder le son [s].');
    if (v.cg === 'g' && /ge[aâoô]/.test(correct)) lines.push('Verbe en -ger : on garde un e après le g devant a et o pour garder le son [ʒ].');
    if (/iions|iiez/.test(correct)) lines.push('Double i : radical ' + C.imparfaitStem(v) + '- + terminaison -ions / -iez.');
    if (/yions|yiez/.test(correct)) lines.push('Ne pas oublier le i après le y : ' + correct + '.');
    return lines;
  }

  function futurNotes(v, lines) {
    var fs = C.futurStem(v);
    if (v.fut && !(new RegExp('^' + v.inf.replace(/e$/, '') + '$').test(fs))) {
      lines.push('Radical irrégulier de ' + '« ' + v.inf + ' » : ' + fs + '-.');
    } else if (/re$/.test(v.inf)) {
      lines.push('Les verbes en -re perdent leur e final : ' + fs + '-.');
    } else if (v.strong) {
      lines.push('Le radical change comme au présent : ' + fs + '-.');
    }
  }

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // ---------- Générateur ----------

  function createGenerator(options) {
    var level = LEVELS[(options && options.level) || 'debutant'] || LEVELS.debutant;
    var pool = level.verbs ? VB.FR_VERBS.filter(function (w) { return level.verbs.indexOf(w.inf) >= 0; }) : VB.FR_VERBS;
    var hard = pool.filter(function (w) { return w.g === 3 || w.irr || w.cg || w.strong || /ier$/.test(w.inf); });
    var recent = [];

    function next() {
      var v, tenseId, p, gender, key, tries = 0;
      do {
        v = level.irregularBias && Math.random() < level.irregularBias ? pick(hard) : pick(pool);
        tenseId = pick(level.tenses);
        var t = C.TENSE_BY_ID[tenseId];
        var persons = level.persons[tenseId] || [0, 1, 2, 3, 4, 5];
        // Avec être, on choisit il/elle/ils/elles pour que l'accord soit sans ambiguïté.
        if (t.aux && v.aux === 'etre') persons = persons.filter(function (q) { return q === 2 || q === 5; });
        if (!persons.length) persons = [2, 5];
        p = pick(persons);
        gender = (p === 2 || p === 5) && Math.random() < 0.5 ? 'f' : 'm';
        key = v.inf + '|' + tenseId + '|' + p;
      } while (recent.indexOf(key) >= 0 && ++tries < 20);
      recent.push(key);
      if (recent.length > 12) recent.shift();

      var correct = C.conjugate(v, tenseId, p, gender);
      var c = buildChoices(v, tenseId, p, gender, correct);
      return {
        prompt: [
          { label: 'Sujet', text: C.pronounFor(p, gender, tenseId) },
          { label: 'Verbe', text: v.inf },
          { label: 'Temps', text: TENSE_DISPLAY[tenseId] }
        ],
        choices: c.choices,
        correctIndex: c.correctIndex,
        answer: correct,
        solution: C.fullForm(p, gender, tenseId, correct),
        explanation: explain(v, tenseId, p, gender, correct),
        format: function (form) { return C.fullForm(p, gender, tenseId, form); },
        meta: { verb: v.inf, tense: tenseId, person: p, gender: gender }
      };
    }
    return { next: next };
  }

  VB.Themes.register({
    id: 'fr-conjugaison',
    lang: 'fr',
    order: 1,
    label: 'Conjugaison',
    description: 'Verbes réguliers et irréguliers, 11 temps',
    available: true,
    levels: Object.keys(LEVELS).map(function (id) {
      var l = LEVELS[id];
      return { id: id, label: l.label, description: l.description, startLevel: l.startLevel };
    }),
    createGenerator: createGenerator
  });

  VB.FrConjTheme = { explain: explain, buildChoices: buildChoices, TENSE_DISPLAY: TENSE_DISPLAY };
})(typeof window !== 'undefined' ? window : globalThis);
