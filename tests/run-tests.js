/*
 * Tests des conjugaisons : compare le moteur à des tableaux de référence écrits à la main
 * (formes du Bescherelle, orthographe traditionnelle).
 * Lancer : node tests/run-tests.js
 */
'use strict';
globalThis.window = globalThis;
require('../data/contenu.js');
require('../js/content.js');
require('../js/themes/registry.js');
require('../js/themes/fr-conjugaison/engine.js');
require('../js/themes/fr-conjugaison/theme.js');
require('../js/themes/en-tenses/theme.js');
require('../js/themes/activites.js');
require('../js/themes/quiz.js');

var C = globalThis.VB.FrConj;
var fails = 0, checks = 0;

function eq(actual, expected, label) {
  checks++;
  if (actual !== expected) {
    fails++;
    console.log('ÉCHEC  ' + label + ' : obtenu « ' + actual + ' », attendu « ' + expected + ' »');
  }
}

// Tableaux complets : [verbe, temps, je, tu, il, nous, vous, ils]
var TABLES = [
  ['parler', 'present', 'parle', 'parles', 'parle', 'parlons', 'parlez', 'parlent'],
  ['parler', 'imparfait', 'parlais', 'parlais', 'parlait', 'parlions', 'parliez', 'parlaient'],
  ['parler', 'passeSimple', 'parlai', 'parlas', 'parla', 'parlâmes', 'parlâtes', 'parlèrent'],
  ['parler', 'futur', 'parlerai', 'parleras', 'parlera', 'parlerons', 'parlerez', 'parleront'],
  ['parler', 'conditionnel', 'parlerais', 'parlerais', 'parlerait', 'parlerions', 'parleriez', 'parleraient'],
  ['parler', 'subjonctif', 'parle', 'parles', 'parle', 'parlions', 'parliez', 'parlent'],
  ['parler', 'passeCompose', 'ai parlé', 'as parlé', 'a parlé', 'avons parlé', 'avez parlé', 'ont parlé'],
  ['parler', 'plusQueParfait', 'avais parlé', 'avais parlé', 'avait parlé', 'avions parlé', 'aviez parlé', 'avaient parlé'],
  ['parler', 'futurAnterieur', 'aurai parlé', 'auras parlé', 'aura parlé', 'aurons parlé', 'aurez parlé', 'auront parlé'],
  ['parler', 'conditionnelPasse', 'aurais parlé', 'aurais parlé', 'aurait parlé', 'aurions parlé', 'auriez parlé', 'auraient parlé'],
  ['parler', 'subjonctifPasse', 'aie parlé', 'aies parlé', 'ait parlé', 'ayons parlé', 'ayez parlé', 'aient parlé'],

  ['manger', 'present', 'mange', 'manges', 'mange', 'mangeons', 'mangez', 'mangent'],
  ['manger', 'imparfait', 'mangeais', 'mangeais', 'mangeait', 'mangions', 'mangiez', 'mangeaient'],
  ['manger', 'passeSimple', 'mangeai', 'mangeas', 'mangea', 'mangeâmes', 'mangeâtes', 'mangèrent'],
  ['manger', 'futur', 'mangerai', 'mangeras', 'mangera', 'mangerons', 'mangerez', 'mangeront'],
  ['manger', 'subjonctif', 'mange', 'manges', 'mange', 'mangions', 'mangiez', 'mangent'],
  ['commencer', 'present', 'commence', 'commences', 'commence', 'commençons', 'commencez', 'commencent'],
  ['commencer', 'imparfait', 'commençais', 'commençais', 'commençait', 'commencions', 'commenciez', 'commençaient'],
  ['commencer', 'passeSimple', 'commençai', 'commenças', 'commença', 'commençâmes', 'commençâtes', 'commencèrent'],
  ['commencer', 'subjonctif', 'commence', 'commences', 'commence', 'commencions', 'commenciez', 'commencent'],
  ['étudier', 'imparfait', 'étudiais', 'étudiais', 'étudiait', 'étudiions', 'étudiiez', 'étudiaient'],
  ['étudier', 'subjonctif', 'étudie', 'étudies', 'étudie', 'étudiions', 'étudiiez', 'étudient'],
  ['appeler', 'present', 'appelle', 'appelles', 'appelle', 'appelons', 'appelez', 'appellent'],
  ['appeler', 'futur', 'appellerai', 'appelleras', 'appellera', 'appellerons', 'appellerez', 'appelleront'],
  ['appeler', 'imparfait', 'appelais', 'appelais', 'appelait', 'appelions', 'appeliez', 'appelaient'],
  ['appeler', 'subjonctif', 'appelle', 'appelles', 'appelle', 'appelions', 'appeliez', 'appellent'],
  ['jeter', 'present', 'jette', 'jettes', 'jette', 'jetons', 'jetez', 'jettent'],
  ['jeter', 'conditionnel', 'jetterais', 'jetterais', 'jetterait', 'jetterions', 'jetteriez', 'jetteraient'],
  ['acheter', 'present', 'achète', 'achètes', 'achète', 'achetons', 'achetez', 'achètent'],
  ['acheter', 'futur', 'achèterai', 'achèteras', 'achètera', 'achèterons', 'achèterez', 'achèteront'],
  ['acheter', 'passeSimple', 'achetai', 'achetas', 'acheta', 'achetâmes', 'achetâtes', 'achetèrent'],
  ['lever', 'present', 'lève', 'lèves', 'lève', 'levons', 'levez', 'lèvent'],
  ['nettoyer', 'present', 'nettoie', 'nettoies', 'nettoie', 'nettoyons', 'nettoyez', 'nettoient'],
  ['nettoyer', 'futur', 'nettoierai', 'nettoieras', 'nettoiera', 'nettoierons', 'nettoierez', 'nettoieront'],
  ['nettoyer', 'subjonctif', 'nettoie', 'nettoies', 'nettoie', 'nettoyions', 'nettoyiez', 'nettoient'],
  ['envoyer', 'present', 'envoie', 'envoies', 'envoie', 'envoyons', 'envoyez', 'envoient'],
  ['envoyer', 'futur', 'enverrai', 'enverras', 'enverra', 'enverrons', 'enverrez', 'enverront'],
  ['envoyer', 'conditionnel', 'enverrais', 'enverrais', 'enverrait', 'enverrions', 'enverriez', 'enverraient'],
  ['envoyer', 'imparfait', 'envoyais', 'envoyais', 'envoyait', 'envoyions', 'envoyiez', 'envoyaient'],

  ['finir', 'present', 'finis', 'finis', 'finit', 'finissons', 'finissez', 'finissent'],
  ['finir', 'imparfait', 'finissais', 'finissais', 'finissait', 'finissions', 'finissiez', 'finissaient'],
  ['finir', 'passeSimple', 'finis', 'finis', 'finit', 'finîmes', 'finîtes', 'finirent'],
  ['finir', 'futur', 'finirai', 'finiras', 'finira', 'finirons', 'finirez', 'finiront'],
  ['finir', 'subjonctif', 'finisse', 'finisses', 'finisse', 'finissions', 'finissiez', 'finissent'],
  ['finir', 'passeCompose', 'ai fini', 'as fini', 'a fini', 'avons fini', 'avez fini', 'ont fini'],
  ['obéir', 'present', 'obéis', 'obéis', 'obéit', 'obéissons', 'obéissez', 'obéissent'],

  ['être', 'present', 'suis', 'es', 'est', 'sommes', 'êtes', 'sont'],
  ['être', 'imparfait', 'étais', 'étais', 'était', 'étions', 'étiez', 'étaient'],
  ['être', 'passeSimple', 'fus', 'fus', 'fut', 'fûmes', 'fûtes', 'furent'],
  ['être', 'futur', 'serai', 'seras', 'sera', 'serons', 'serez', 'seront'],
  ['être', 'conditionnel', 'serais', 'serais', 'serait', 'serions', 'seriez', 'seraient'],
  ['être', 'subjonctif', 'sois', 'sois', 'soit', 'soyons', 'soyez', 'soient'],
  ['être', 'passeCompose', 'ai été', 'as été', 'a été', 'avons été', 'avez été', 'ont été'],
  ['avoir', 'present', 'ai', 'as', 'a', 'avons', 'avez', 'ont'],
  ['avoir', 'imparfait', 'avais', 'avais', 'avait', 'avions', 'aviez', 'avaient'],
  ['avoir', 'passeSimple', 'eus', 'eus', 'eut', 'eûmes', 'eûtes', 'eurent'],
  ['avoir', 'futur', 'aurai', 'auras', 'aura', 'aurons', 'aurez', 'auront'],
  ['avoir', 'subjonctif', 'aie', 'aies', 'ait', 'ayons', 'ayez', 'aient'],
  ['avoir', 'passeCompose', 'ai eu', 'as eu', 'a eu', 'avons eu', 'avez eu', 'ont eu'],
  ['aller', 'present', 'vais', 'vas', 'va', 'allons', 'allez', 'vont'],
  ['aller', 'imparfait', 'allais', 'allais', 'allait', 'allions', 'alliez', 'allaient'],
  ['aller', 'passeSimple', 'allai', 'allas', 'alla', 'allâmes', 'allâtes', 'allèrent'],
  ['aller', 'futur', 'irai', 'iras', 'ira', 'irons', 'irez', 'iront'],
  ['aller', 'conditionnel', 'irais', 'irais', 'irait', 'irions', 'iriez', 'iraient'],
  ['aller', 'subjonctif', 'aille', 'ailles', 'aille', 'allions', 'alliez', 'aillent'],
  ['aller', 'passeCompose', 'suis allé', 'es allé', 'est allé', 'sommes allés', 'êtes allés', 'sont allés'],
  ['aller', 'plusQueParfait', 'étais allé', 'étais allé', 'était allé', 'étions allés', 'étiez allés', 'étaient allés'],
  ['aller', 'subjonctifPasse', 'sois allé', 'sois allé', 'soit allé', 'soyons allés', 'soyez allés', 'soient allés'],
  ['faire', 'present', 'fais', 'fais', 'fait', 'faisons', 'faites', 'font'],
  ['faire', 'imparfait', 'faisais', 'faisais', 'faisait', 'faisions', 'faisiez', 'faisaient'],
  ['faire', 'passeSimple', 'fis', 'fis', 'fit', 'fîmes', 'fîtes', 'firent'],
  ['faire', 'futur', 'ferai', 'feras', 'fera', 'ferons', 'ferez', 'feront'],
  ['faire', 'subjonctif', 'fasse', 'fasses', 'fasse', 'fassions', 'fassiez', 'fassent'],
  ['dire', 'subjonctif', 'dise', 'dises', 'dise', 'disions', 'disiez', 'disent'],
  ['dire', 'passeSimple', 'dis', 'dis', 'dit', 'dîmes', 'dîtes', 'dirent'],
  ['pouvoir', 'present', 'peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'],
  ['pouvoir', 'futur', 'pourrai', 'pourras', 'pourra', 'pourrons', 'pourrez', 'pourront'],
  ['pouvoir', 'subjonctif', 'puisse', 'puisses', 'puisse', 'puissions', 'puissiez', 'puissent'],
  ['pouvoir', 'passeSimple', 'pus', 'pus', 'put', 'pûmes', 'pûtes', 'purent'],
  ['vouloir', 'subjonctif', 'veuille', 'veuilles', 'veuille', 'voulions', 'vouliez', 'veuillent'],
  ['vouloir', 'futur', 'voudrai', 'voudras', 'voudra', 'voudrons', 'voudrez', 'voudront'],
  ['savoir', 'subjonctif', 'sache', 'saches', 'sache', 'sachions', 'sachiez', 'sachent'],
  ['savoir', 'imparfait', 'savais', 'savais', 'savait', 'savions', 'saviez', 'savaient'],
  ['devoir', 'passeSimple', 'dus', 'dus', 'dut', 'dûmes', 'dûtes', 'durent'],
  ['devoir', 'subjonctif', 'doive', 'doives', 'doive', 'devions', 'deviez', 'doivent'],
  ['devoir', 'passeCompose', 'ai dû', 'as dû', 'a dû', 'avons dû', 'avez dû', 'ont dû'],
  ['venir', 'passeSimple', 'vins', 'vins', 'vint', 'vînmes', 'vîntes', 'vinrent'],
  ['venir', 'futur', 'viendrai', 'viendras', 'viendra', 'viendrons', 'viendrez', 'viendront'],
  ['venir', 'subjonctif', 'vienne', 'viennes', 'vienne', 'venions', 'veniez', 'viennent'],
  ['venir', 'imparfait', 'venais', 'venais', 'venait', 'venions', 'veniez', 'venaient'],
  ['tenir', 'passeSimple', 'tins', 'tins', 'tint', 'tînmes', 'tîntes', 'tinrent'],
  ['prendre', 'passeSimple', 'pris', 'pris', 'prit', 'prîmes', 'prîtes', 'prirent'],
  ['prendre', 'subjonctif', 'prenne', 'prennes', 'prenne', 'prenions', 'preniez', 'prennent'],
  ['prendre', 'futur', 'prendrai', 'prendras', 'prendra', 'prendrons', 'prendrez', 'prendront'],
  ['prendre', 'imparfait', 'prenais', 'prenais', 'prenait', 'prenions', 'preniez', 'prenaient'],
  ['mettre', 'passeSimple', 'mis', 'mis', 'mit', 'mîmes', 'mîtes', 'mirent'],
  ['voir', 'futur', 'verrai', 'verras', 'verra', 'verrons', 'verrez', 'verront'],
  ['voir', 'imparfait', 'voyais', 'voyais', 'voyait', 'voyions', 'voyiez', 'voyaient'],
  ['voir', 'subjonctif', 'voie', 'voies', 'voie', 'voyions', 'voyiez', 'voient'],
  ['voir', 'passeSimple', 'vis', 'vis', 'vit', 'vîmes', 'vîtes', 'virent'],
  ['croire', 'subjonctif', 'croie', 'croies', 'croie', 'croyions', 'croyiez', 'croient'],
  ['croire', 'passeSimple', 'crus', 'crus', 'crut', 'crûmes', 'crûtes', 'crurent'],
  ['boire', 'subjonctif', 'boive', 'boives', 'boive', 'buvions', 'buviez', 'boivent'],
  ['boire', 'imparfait', 'buvais', 'buvais', 'buvait', 'buvions', 'buviez', 'buvaient'],
  ['écrire', 'imparfait', 'écrivais', 'écrivais', 'écrivait', 'écrivions', 'écriviez', 'écrivaient'],
  ['écrire', 'passeSimple', 'écrivis', 'écrivis', 'écrivit', 'écrivîmes', 'écrivîtes', 'écrivirent'],
  ['lire', 'passeSimple', 'lus', 'lus', 'lut', 'lûmes', 'lûtes', 'lurent'],
  ['connaître', 'futur', 'connaîtrai', 'connaîtras', 'connaîtra', 'connaîtrons', 'connaîtrez', 'connaîtront'],
  ['connaître', 'subjonctif', 'connaisse', 'connaisses', 'connaisse', 'connaissions', 'connaissiez', 'connaissent'],
  ['vivre', 'passeSimple', 'vécus', 'vécus', 'vécut', 'vécûmes', 'vécûtes', 'vécurent'],
  ['recevoir', 'subjonctif', 'reçoive', 'reçoives', 'reçoive', 'recevions', 'receviez', 'reçoivent'],
  ['recevoir', 'futur', 'recevrai', 'recevras', 'recevra', 'recevrons', 'recevrez', 'recevront'],
  ['recevoir', 'passeSimple', 'reçus', 'reçus', 'reçut', 'reçûmes', 'reçûtes', 'reçurent'],
  ['ouvrir', 'passeSimple', 'ouvris', 'ouvris', 'ouvrit', 'ouvrîmes', 'ouvrîtes', 'ouvrirent'],
  ['ouvrir', 'futur', 'ouvrirai', 'ouvriras', 'ouvrira', 'ouvrirons', 'ouvrirez', 'ouvriront'],
  ['courir', 'futur', 'courrai', 'courras', 'courra', 'courrons', 'courrez', 'courront'],
  ['mourir', 'futur', 'mourrai', 'mourras', 'mourra', 'mourrons', 'mourrez', 'mourront'],
  ['mourir', 'subjonctif', 'meure', 'meures', 'meure', 'mourions', 'mouriez', 'meurent'],
  ['naître', 'passeSimple', 'naquis', 'naquis', 'naquit', 'naquîmes', 'naquîtes', 'naquirent'],
  ['naître', 'imparfait', 'naissais', 'naissais', 'naissait', 'naissions', 'naissiez', 'naissaient'],
  ['peindre', 'imparfait', 'peignais', 'peignais', 'peignait', 'peignions', 'peigniez', 'peignaient'],
  ['peindre', 'passeSimple', 'peignis', 'peignis', 'peignit', 'peignîmes', 'peignîtes', 'peignirent'],
  ['craindre', 'subjonctif', 'craigne', 'craignes', 'craigne', 'craignions', 'craigniez', 'craignent'],
  ['conduire', 'passeSimple', 'conduisis', 'conduisis', 'conduisit', 'conduisîmes', 'conduisîtes', 'conduisirent'],
  ['rire', 'imparfait', 'riais', 'riais', 'riait', 'riions', 'riiez', 'riaient'],
  ['rire', 'subjonctif', 'rie', 'ries', 'rie', 'riions', 'riiez', 'rient'],
  ['rire', 'passeSimple', 'ris', 'ris', 'rit', 'rîmes', 'rîtes', 'rirent'],
  ['suivre', 'passeSimple', 'suivis', 'suivis', 'suivit', 'suivîmes', 'suivîtes', 'suivirent'],
  ['rendre', 'passeSimple', 'rendis', 'rendis', 'rendit', 'rendîmes', 'rendîtes', 'rendirent'],
  ['attendre', 'subjonctif', 'attende', 'attendes', 'attende', 'attendions', 'attendiez', 'attendent'],
  ['partir', 'passeCompose', 'suis parti', 'es parti', 'est parti', 'sommes partis', 'êtes partis', 'sont partis'],
  ['venir', 'futurAnterieur', 'serai venu', 'seras venu', 'sera venu', 'serons venus', 'serez venus', 'seront venus'],
  ['naître', 'conditionnelPasse', 'serais né', 'serais né', 'serait né', 'serions nés', 'seriez nés', 'seraient nés'],
  ['prendre', 'plusQueParfait', 'avais pris', 'avais pris', 'avait pris', 'avions pris', 'aviez pris', 'avaient pris'],
  ['ouvrir', 'passeCompose', 'ai ouvert', 'as ouvert', 'a ouvert', 'avons ouvert', 'avez ouvert', 'ont ouvert'],
  // Verbes ajoutés (familles et cas particuliers)
  ['semer', 'futur', 'sèmerai', 'sèmeras', 'sèmera', 'sèmerons', 'sèmerez', 'sèmeront'],
  ['projeter', 'present', 'projette', 'projettes', 'projette', 'projetons', 'projetez', 'projettent'],
  ['essuyer', 'futur', 'essuierai', 'essuieras', 'essuiera', 'essuierons', 'essuierez', 'essuieront'],
  ['apercevoir', 'present', 'aperçois', 'aperçois', 'aperçoit', 'apercevons', 'apercevez', 'aperçoivent'],
  ['acquérir', 'subjonctif', 'acquière', 'acquières', 'acquière', 'acquérions', 'acquériez', 'acquièrent'],
  ['résoudre', 'passeSimple', 'résolus', 'résolus', 'résolut', 'résolûmes', 'résolûtes', 'résolurent'],
  ['vaincre', 'present', 'vaincs', 'vaincs', 'vainc', 'vainquons', 'vainquez', 'vainquent'],
  ['coudre', 'imparfait', 'cousais', 'cousais', 'cousait', 'cousions', 'cousiez', 'cousaient'],
  ['cueillir', 'futur', 'cueillerai', 'cueilleras', 'cueillera', 'cueillerons', 'cueillerez', 'cueilleront'],
  ['valoir', 'subjonctif', 'vaille', 'vailles', 'vaille', 'valions', 'valiez', 'vaillent'],
  ['interdire', 'present', 'interdis', 'interdis', 'interdit', 'interdisons', 'interdisez', 'interdisent'],
  ['satisfaire', 'present', 'satisfais', 'satisfais', 'satisfait', 'satisfaisons', 'satisfaites', 'satisfont'],
  ['éteindre', 'passeSimple', 'éteignis', 'éteignis', 'éteignit', 'éteignîmes', 'éteignîtes', 'éteignirent'],
  ['interrompre', 'present', 'interromps', 'interromps', 'interrompt', 'interrompons', 'interrompez', 'interrompent'],
  ['devenir', 'passeCompose', 'suis devenu', 'es devenu', 'est devenu', 'sommes devenus', 'êtes devenus', 'sont devenus'],
  ['bouillir', 'present', 'bous', 'bous', 'bout', 'bouillons', 'bouillez', 'bouillent'],
  ['fuir', 'subjonctif', 'fuie', 'fuies', 'fuie', 'fuyions', 'fuyiez', 'fuient']
];

TABLES.forEach(function (row) {
  for (var p = 0; p < 6; p++) {
    eq(C.conjugate(row[0], row[1], p), row[2 + p], row[0] + ' / ' + row[1] + ' / personne ' + p);
  }
});

// Accords au féminin avec être.
eq(C.conjugate('aller', 'passeCompose', 2, 'f'), 'est allée', 'elle est allée');
eq(C.conjugate('aller', 'passeCompose', 5, 'f'), 'sont allées', 'elles sont allées');
eq(C.conjugate('mourir', 'plusQueParfait', 2, 'f'), 'était morte', 'elle était morte');
eq(C.conjugate('naître', 'passeCompose', 5, 'f'), 'sont nées', 'elles sont nées');
eq(C.conjugate('venir', 'subjonctifPasse', 5, 'f'), 'soient venues', "qu'elles soient venues");

// Pronoms et élision.
eq(C.fullForm(0, 'm', 'passeCompose', 'ai fini'), "j'ai fini", "j'ai fini");
eq(C.fullForm(3, 'm', 'subjonctif', 'finissions'), 'que nous finissions', 'que nous finissions');
eq(C.fullForm(0, 'm', 'subjonctif', 'aille'), "que j'aille", "que j'aille");
eq(C.fullForm(5, 'f', 'subjonctif', 'aillent'), "qu'elles aillent", "qu'elles aillent");
eq(C.fullForm(2, 'm', 'futur', 'ira'), 'il ira', 'il ira');

// Toutes les combinaisons doivent produire une forme non vide.
C.TENSES.forEach(function (t) {
  globalThis.VB.FR_VERBS.forEach(function (v) {
    for (var p = 0; p < 6; p++) {
      var f = C.conjugate(v, t.id, p);
      checks++;
      if (!f || /undefined|null/.test(f)) { fails++; console.log('ÉCHEC  forme vide : ' + v.inf + ' ' + t.id + ' ' + p); }
    }
  });
});

// Le générateur de questions : la bonne réponse est toujours unique parmi les choix.
var theme = globalThis.VB.Themes.get('fr-conjugaison');
['debutant', 'intermediaire', 'avance', 'expert'].forEach(function (level) {
  var gen = theme.createGenerator({ level: level });
  for (var i = 0; i < 3000; i++) {
    var q = gen.next();
    checks++;
    var correct = q.choices[q.correctIndex];
    var uniq = new Set(q.choices);
    if (q.choices.length !== 4 || uniq.size !== 4 || correct !== q.answer) {
      fails++;
      console.log('ÉCHEC  question invalide : ' + JSON.stringify(q));
      break;
    }
    var expected = C.conjugate(q.meta.verb, q.meta.tense, q.meta.person, q.meta.gender);
    checks++;
    if (expected !== correct) { fails++; console.log('ÉCHEC  réponse incohérente : ' + JSON.stringify(q.meta)); }
  }
});

// ---------- Anglais : temps des verbes ----------
var E = globalThis.VB.EnConj;
// [verbe, temps, I, you, he, she, we, they]
var EN_TABLES = [
  ['argue', 'presentContinuous', 'am arguing', 'are arguing', 'is arguing', 'is arguing', 'are arguing', 'are arguing'],
  ['prefer', 'pastSimple', 'preferred', 'preferred', 'preferred', 'preferred', 'preferred', 'preferred'],
  ['visit', 'pastSimple', 'visited', 'visited', 'visited', 'visited', 'visited', 'visited'],
  ['agree', 'presentContinuous', 'am agreeing', 'are agreeing', 'is agreeing', 'is agreeing', 'are agreeing', 'are agreeing'],
  ['tie', 'presentContinuous', 'am tying', 'are tying', 'is tying', 'is tying', 'are tying', 'are tying'],
  ['undo', 'presentSimple', 'undo', 'undo', 'undoes', 'undoes', 'undo', 'undo'],
  ['forbid', 'presentPerfect', 'have forbidden', 'have forbidden', 'has forbidden', 'has forbidden', 'have forbidden', 'have forbidden'],
  ['obey', 'pastSimple', 'obeyed', 'obeyed', 'obeyed', 'obeyed', 'obeyed', 'obeyed'],
  ['be', 'presentSimple', 'am', 'are', 'is', 'is', 'are', 'are'],
  ['be', 'pastSimple', 'was', 'were', 'was', 'was', 'were', 'were'],
  ['go', 'presentSimple', 'go', 'go', 'goes', 'goes', 'go', 'go'],
  ['study', 'presentSimple', 'study', 'study', 'studies', 'studies', 'study', 'study'],
  ['watch', 'presentSimple', 'watch', 'watch', 'watches', 'watches', 'watch', 'watch'],
  ['have', 'presentSimple', 'have', 'have', 'has', 'has', 'have', 'have'],
  ['play', 'presentSimple', 'play', 'play', 'plays', 'plays', 'play', 'play'],
  ['swim', 'presentContinuous', 'am swimming', 'are swimming', 'is swimming', 'is swimming', 'are swimming', 'are swimming'],
  ['make', 'pastContinuous', 'was making', 'were making', 'was making', 'was making', 'were making', 'were making'],
  ['die', 'presentContinuous', 'am dying', 'are dying', 'is dying', 'is dying', 'are dying', 'are dying'],
  ['see', 'presentContinuous', 'am seeing', 'are seeing', 'is seeing', 'is seeing', 'are seeing', 'are seeing'],
  ['stop', 'pastSimple', 'stopped', 'stopped', 'stopped', 'stopped', 'stopped', 'stopped'],
  ['study', 'pastSimple', 'studied', 'studied', 'studied', 'studied', 'studied', 'studied'],
  ['play', 'pastSimple', 'played', 'played', 'played', 'played', 'played', 'played'],
  ['live', 'pastSimple', 'lived', 'lived', 'lived', 'lived', 'lived', 'lived'],
  ['buy', 'pastSimple', 'bought', 'bought', 'bought', 'bought', 'bought', 'bought'],
  ['go', 'presentPerfect', 'have gone', 'have gone', 'has gone', 'has gone', 'have gone', 'have gone'],
  ['write', 'pastPerfect', 'had written', 'had written', 'had written', 'had written', 'had written', 'had written'],
  ['run', 'presentPerfectContinuous', 'have been running', 'have been running', 'has been running', 'has been running', 'have been running', 'have been running'],
  ['eat', 'futureWill', 'will eat', 'will eat', 'will eat', 'will eat', 'will eat', 'will eat'],
  ['do', 'goingTo', 'am going to do', 'are going to do', 'is going to do', 'is going to do', 'are going to do', 'are going to do'],
  ['forget', 'futurePerfect', 'will have forgotten', 'will have forgotten', 'will have forgotten', 'will have forgotten', 'will have forgotten', 'will have forgotten'],
  ['choose', 'conditionalPerfect', 'would have chosen', 'would have chosen', 'would have chosen', 'would have chosen', 'would have chosen', 'would have chosen'],
  ['plan', 'conditional', 'would plan', 'would plan', 'would plan', 'would plan', 'would plan', 'would plan']
];
EN_TABLES.forEach(function (row) {
  if (!row[1]) return;
  var v = E.find(row[0]);
  if (!v) { checks++; fails++; console.log('ÉCHEC  verbe anglais absent : ' + row[0]); return; }
  for (var p = 0; p < 6; p++) eq(E.conjugate(v, row[1], p), row[2 + p], row[0] + ' / ' + row[1] + ' / ' + E.SUBJECTS[p]);
});

// ---------- Banques de questions ----------
var short = function (x) { return typeof x === 'string' && x.trim() && x.length <= 20; };
function itemOk(type, it) {
  if (type === 'ordre') {
    var segs = globalThis.VB.Activities.segments(it.s);
    return segs.length >= 3 && segs.length <= 8 && segs.every(short);
  }
  if (type === 'classer') {
    return short(it.w) && Array.isArray(it.c) && it.c.length >= 2 && it.c.length <= 3 && it.c.every(short) &&
      new Set(it.c).size === it.c.length && it.c.indexOf(it.a) >= 0;
  }
  var all = [it.a].concat(it.d);
  return it.d.length === 3 && new Set(all).size === 4 && all.every(short) &&
    (type === 'intrus' || (it.s && it.s.split('___').length <= 2));
}
globalThis.VB.CONTENT.quiz.forEach(function (def) {
  var id = def.id;
  var th = globalThis.VB.Themes.get(id);
  var perLevel = [0, 0, 0, 0, 0];
  th.items.forEach(function (it, n) {
    var label = id + ' #' + n + ' (' + (it.a || it.s) + ')';
    checks++;
    var ok = it.lv >= 1 && it.lv <= 4 && it.e && itemOk(def.type || 'quiz', it);
    if (!ok) { fails++; console.log('ÉCHEC  item invalide : ' + label); }
    perLevel[it.lv]++;
  });
  for (var L = 1; L <= 4; L++) {
    checks++;
    if (perLevel[L] < 10) { fails++; console.log('ÉCHEC  ' + id + ' : seulement ' + perLevel[L] + ' questions au niveau ' + L); }
  }
});

// ---------- Tous les thèmes : questions bien formées ----------
globalThis.VB.Themes.list('fr').concat(globalThis.VB.Themes.list('en')).forEach(function (th) {
  if (!th.available) return;
  th.levels.forEach(function (lv) {
    var gen = th.createGenerator({ level: lv.id });
    for (var i = 0; i < 1500; i++) {
      var q = gen.next();
      checks++;
      var bad;
      if (q.mode === 'zones') {
        bad = q.choices.length !== 1 || q.zones[q.zoneAnswer] !== q.answer || q.zones.length < 2 || !q.explanation.length;
      } else {
        var n = th.type === 'ordre' ? q.choices.length : 4; // phrase en désordre : moins de choix en fin de phrase
        bad = n < 2 || q.choices.length !== n || new Set(q.choices).size !== n || q.choices[q.correctIndex] !== q.answer ||
          !q.explanation.length || !q.solution || /___/.test(q.solution);
      }
      bad = bad || q.choices.some(function (x) { return x.length > 20; });
      if (q.onResult) q.onResult(Math.random() < 0.7, true);
      if (bad) { fails++; console.log('ÉCHEC  ' + th.id + ' / ' + lv.id + ' : ' + JSON.stringify(q.choices) + ' → ' + q.answer); break; }
    }
  });
});

// ---------- Phrase en désordre : les étapes reconstituent la phrase, une erreur ne fait pas avancer ----------
['fr-ordre', 'en-ordre'].forEach(function (id) {
  var gen = globalThis.VB.Themes.get(id).createGenerator({ level: 'avance' });
  for (var k = 0; k < 200; k++) {
    var q = gen.next(), item = q.meta.item, segs = globalThis.VB.Activities.segments(item.s);
    checks++;
    for (var st = 0; st < segs.length - 1; st++) {
      if (st) q = gen.next();
      if (q.meta.item !== item || q.answer !== segs[st]) { fails++; console.log('ÉCHEC  ' + id + ' : étape ' + st + ' de « ' + item.s + ' »'); break; }
      if (st === 0) {
        q.onResult(false, false);           // erreur, nouvelle tentative à venir : même étape
        q = gen.next();
        if (q.answer !== segs[0]) { fails++; console.log('ÉCHEC  ' + id + ' : une erreur a fait avancer la phrase'); break; }
      }
      q.onResult(true, true);
    }
  }
});

console.log((fails ? '✗ ' : '✓ ') + (checks - fails) + '/' + checks + ' vérifications réussies');
process.exit(fails ? 1 : 0);
