/*
 * M Chute Libre — moteur de conjugaison française.
 * Conjugue les verbes de VB.FR_VERBS à 11 temps de l'indicatif, du conditionnel et du subjonctif.
 * Personnes : 0 je, 1 tu, 2 il/elle, 3 nous, 4 vous, 5 ils/elles.
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});

  var TENSES = [
    { id: 'present', label: 'présent', mood: 'indicatif' },
    { id: 'imparfait', label: 'imparfait', mood: 'indicatif' },
    { id: 'passeSimple', label: 'passé simple', mood: 'indicatif' },
    { id: 'futur', label: 'futur simple', mood: 'indicatif' },
    { id: 'conditionnel', label: 'conditionnel présent', mood: 'conditionnel' },
    { id: 'subjonctif', label: 'subjonctif présent', mood: 'subjonctif' },
    { id: 'passeCompose', label: 'passé composé', mood: 'indicatif', aux: 'present' },
    { id: 'plusQueParfait', label: 'plus-que-parfait', mood: 'indicatif', aux: 'imparfait' },
    { id: 'futurAnterieur', label: 'futur antérieur', mood: 'indicatif', aux: 'futur' },
    { id: 'conditionnelPasse', label: 'conditionnel passé', mood: 'conditionnel', aux: 'conditionnel' },
    { id: 'subjonctifPasse', label: 'subjonctif passé', mood: 'subjonctif', aux: 'subjonctif' }
  ];
  var TENSE_BY_ID = {};
  TENSES.forEach(function (t) { TENSE_BY_ID[t.id] = t; });

  var END = {
    imparfait: ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'],
    futur: ['ai', 'as', 'a', 'ons', 'ez', 'ont'],
    subjonctif: ['e', 'es', 'e', 'ions', 'iez', 'ent'],
    ps: {
      a: ['ai', 'as', 'a', 'âmes', 'âtes', 'èrent'],
      i: ['is', 'is', 'it', 'îmes', 'îtes', 'irent'],
      u: ['us', 'us', 'ut', 'ûmes', 'ûtes', 'urent'],
      'in': ['ins', 'ins', 'int', 'înmes', 'întes', 'inrent']
    }
  };

  // Pas de cache : l'éditeur peut modifier la liste des verbes pendant que la page est ouverte.
  function findVerb(inf) {
    var list = VB.FR_VERBS || [];
    for (var i = 0; i < list.length; i++) if (list[i].inf === inf) return list[i];
    return undefined;
  }

  // Ajoute une terminaison en respectant les règles -cer (ç) et -ger (ge) devant a / o.
  function join(v, stem, ending) {
    if (v.cg === 'c' && /c$/.test(stem) && /^[aâoô]/.test(ending)) return stem.slice(0, -1) + 'ç' + ending;
    if (v.cg === 'g' && /g$/.test(stem) && /^[aâoô]/.test(ending)) return stem + 'e' + ending;
    return stem + ending;
  }

  function present(v) {
    if (v.pres) return v.pres.slice();
    if (v.g === 1) {
      var s = v.strong || v.stem;
      return [s + 'e', s + 'es', s + 'e', join(v, v.stem, 'ons'), v.stem + 'ez', s + 'ent'];
    }
    if (v.g === 2) {
      var r = v.stem;
      return [r + 'is', r + 'is', r + 'it', r + 'issons', r + 'issez', r + 'issent'];
    }
    throw new Error('Présent manquant pour ' + v.inf);
  }

  function imparfaitStem(v) {
    if (v.imp) return v.imp;
    if (v.g === 1) return v.stem;
    if (v.g === 2) return v.stem + 'iss';
    return present(v)[3].replace(/ons$/, '');
  }

  function futurStem(v) {
    if (v.fut) return v.fut;
    if (v.g === 1) return v.strong ? v.strong + 'er' : v.inf;
    if (v.g === 2) return v.inf;
    throw new Error('Radical du futur manquant pour ' + v.inf);
  }

  function psSpec(v) {
    if (v.ps) return v.ps;
    if (v.g === 1) return [v.stem, 'a'];
    if (v.g === 2) return [v.stem, 'i'];
    throw new Error('Passé simple manquant pour ' + v.inf);
  }

  function subjStems(v) {
    var s1 = v.subj1 || present(v)[5].replace(/ent$/, '');
    var s2 = v.subj2 || imparfaitStem(v);
    return [s1, s2];
  }

  function participle(v) {
    if (v.pp) return v.pp;
    if (v.g === 1) return v.stem + 'é';
    if (v.g === 2) return v.stem + 'i';
    throw new Error('Participe passé manquant pour ' + v.inf);
  }

  function auxVerb(v) { return findVerb(v.aux === 'etre' ? 'être' : 'avoir'); }

  // Accord du participe passé avec le sujet (auxiliaire être). gender : 'm' | 'f'.
  function agree(pp, person, gender) {
    var plural = person >= 3;
    var out = pp;
    if (gender === 'f') out += 'e';
    if (plural && !/s$/.test(out)) out += 's';
    return out;
  }

  function simple(v, tenseId, p) {
    switch (tenseId) {
      case 'present': return present(v)[p];
      case 'imparfait': return join(v, imparfaitStem(v), END.imparfait[p]);
      case 'passeSimple':
        var ps = psSpec(v);
        return join(v, ps[0], END.ps[ps[1]][p]);
      case 'futur': return futurStem(v) + END.futur[p];
      case 'conditionnel': return futurStem(v) + END.imparfait[p];
      case 'subjonctif':
        if (v.subj) return v.subj[p];
        var st = subjStems(v);
        return join(v, p === 3 || p === 4 ? st[1] : st[0], END.subjonctif[p]);
    }
    throw new Error('Temps inconnu : ' + tenseId);
  }

  /**
   * Conjugue un verbe.
   * @param {object|string} verb  entrée de VB.FR_VERBS ou infinitif
   * @param {string} tenseId      identifiant du temps (voir TENSES)
   * @param {number} person       0..5
   * @param {string} [gender]     'm' (défaut) ou 'f' — utile pour l'accord avec être
   * @returns {string} forme conjuguée sans pronom (ex. « finissions », « sont allées »)
   */
  function conjugate(verb, tenseId, person, gender) {
    var v = typeof verb === 'string' ? findVerb(verb) : verb;
    if (!v) throw new Error('Verbe inconnu : ' + verb);
    var t = TENSE_BY_ID[tenseId];
    if (!t) throw new Error('Temps inconnu : ' + tenseId);
    if (!t.aux) return simple(v, tenseId, person);
    var aux = simple(auxVerb(v), t.aux, person);
    var pp = participle(v);
    if (v.aux === 'etre') pp = agree(pp, person, gender || 'm');
    return aux + ' ' + pp;
  }

  var PRONOUNS = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
  function startsWithVowel(s) { return /^[aeiouyéèêâîôûh]/i.test(s); }

  // Pronom affiché devant la forme : « j'ai », « elle », « que nous »…
  function pronounFor(person, gender, tenseId, form) {
    var pr = PRONOUNS[person];
    if (gender === 'f' && person === 2) pr = 'elle';
    if (gender === 'f' && person === 5) pr = 'elles';
    var t = TENSE_BY_ID[tenseId];
    var isSubj = t && t.mood === 'subjonctif';
    if (form !== undefined && person === 0 && startsWithVowel(form)) pr = "j'";
    if (isSubj) {
      if (pr === 'il' || pr === 'ils' || pr === 'elle' || pr === 'elles') pr = "qu'" + pr;
      else pr = 'que ' + pr;
    }
    return pr;
  }

  // Phrase complète : « que nous finissions », « j'ai fini », « elles sont allées ».
  function fullForm(person, gender, tenseId, form) {
    var pr = pronounFor(person, gender, tenseId, form);
    return /'$/.test(pr) ? pr + form : pr + ' ' + form;
  }

  VB.FrConj = {
    TENSES: TENSES,
    TENSE_BY_ID: TENSE_BY_ID,
    conjugate: conjugate,
    findVerb: findVerb,
    present: present,
    imparfaitStem: imparfaitStem,
    futurStem: futurStem,
    psSpec: psSpec,
    subjStems: subjStems,
    participle: participle,
    pronounFor: pronounFor,
    fullForm: fullForm,
    join: join,
    END: END
  };
})(typeof window !== 'undefined' ? window : globalThis);
