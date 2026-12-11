/*
 * Mots Chute Libre — données des verbes français.
 *
 * Champs :
 *   inf     infinitif
 *   g       groupe (1, 2 ou 3)
 *   stem    radical (1er et 2e groupes)
 *   strong  radical « fort » du 1er groupe pour je/tu/il/ils (appell-, achèt-, envoi-)
 *   cg      'c' (-cer : ç devant a/o) ou 'g' (-ger : ge devant a/o)
 *   aux     'etre' si le verbe se conjugue avec être (sinon avoir)
 *   pres    présent de l'indicatif (6 formes) — obligatoire pour le 3e groupe
 *   imp     radical de l'imparfait s'il ne vient pas de « nous » au présent
 *   ps      passé simple : [radical, type] avec type 'a' | 'i' | 'u' | 'in'
 *   fut     radical du futur / conditionnel s'il n'est pas régulier
 *   subj    subjonctif présent complet (6 formes) pour être / avoir
 *   subj1   radical du subjonctif (je, tu, il, ils) s'il est irrégulier
 *   subj2   radical du subjonctif (nous, vous) s'il est irrégulier
 *   pp      participe passé (3e groupe)
 *   irr     true si le verbe est considéré comme irrégulier (pour les explications)
 *
 * Pour ajouter un verbe : copier une entrée proche, puis lancer « node tests/run-tests.js ».
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});

  VB.FR_VERBS = [
    // ---------- 1er groupe ----------
    { inf: 'parler', g: 1, stem: 'parl' },
    { inf: 'chanter', g: 1, stem: 'chant' },
    { inf: 'aimer', g: 1, stem: 'aim' },
    { inf: 'jouer', g: 1, stem: 'jou' },
    { inf: 'travailler', g: 1, stem: 'travaill' },
    { inf: 'étudier', g: 1, stem: 'étudi' },
    { inf: 'oublier', g: 1, stem: 'oubli' },
    { inf: 'arriver', g: 1, stem: 'arriv', aux: 'etre' },
    { inf: 'tomber', g: 1, stem: 'tomb', aux: 'etre' },
    { inf: 'rester', g: 1, stem: 'rest', aux: 'etre' },
    { inf: 'entrer', g: 1, stem: 'entr', aux: 'etre' },
    { inf: 'manger', g: 1, stem: 'mang', cg: 'g' },
    { inf: 'voyager', g: 1, stem: 'voyag', cg: 'g' },
    { inf: 'nager', g: 1, stem: 'nag', cg: 'g' },
    { inf: 'commencer', g: 1, stem: 'commenc', cg: 'c' },
    { inf: 'lancer', g: 1, stem: 'lanc', cg: 'c' },
    { inf: 'appeler', g: 1, stem: 'appel', strong: 'appell' },
    { inf: 'jeter', g: 1, stem: 'jet', strong: 'jett' },
    { inf: 'acheter', g: 1, stem: 'achet', strong: 'achèt' },
    { inf: 'lever', g: 1, stem: 'lev', strong: 'lèv' },
    { inf: 'nettoyer', g: 1, stem: 'nettoy', strong: 'nettoi' },
    { inf: 'envoyer', g: 1, stem: 'envoy', strong: 'envoi', fut: 'enverr', irr: true },

    // ---------- 2e groupe ----------
    { inf: 'finir', g: 2, stem: 'fin' },
    { inf: 'choisir', g: 2, stem: 'chois' },
    { inf: 'réussir', g: 2, stem: 'réuss' },
    { inf: 'grandir', g: 2, stem: 'grand' },
    { inf: 'réfléchir', g: 2, stem: 'réfléch' },
    { inf: 'obéir', g: 2, stem: 'obé' },

    // ---------- 3e groupe ----------
    {
      inf: 'être', g: 3, irr: true,
      pres: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'],
      imp: 'ét', ps: ['f', 'u'], fut: 'ser',
      subj: ['sois', 'sois', 'soit', 'soyons', 'soyez', 'soient'],
      pp: 'été'
    },
    {
      inf: 'avoir', g: 3, irr: true,
      pres: ['ai', 'as', 'a', 'avons', 'avez', 'ont'],
      ps: ['e', 'u'], fut: 'aur',
      subj: ['aie', 'aies', 'ait', 'ayons', 'ayez', 'aient'],
      pp: 'eu'
    },
    {
      inf: 'aller', g: 3, aux: 'etre', irr: true,
      pres: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'],
      ps: ['all', 'a'], fut: 'ir', subj1: 'aill', pp: 'allé'
    },
    {
      inf: 'faire', g: 3, irr: true,
      pres: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'],
      ps: ['f', 'i'], fut: 'fer', subj1: 'fass', subj2: 'fass', pp: 'fait'
    },
    {
      inf: 'dire', g: 3, irr: true,
      pres: ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'],
      ps: ['d', 'i'], fut: 'dir', pp: 'dit'
    },
    {
      inf: 'pouvoir', g: 3, irr: true,
      pres: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'],
      ps: ['p', 'u'], fut: 'pourr', subj1: 'puiss', subj2: 'puiss', pp: 'pu'
    },
    {
      inf: 'vouloir', g: 3, irr: true,
      pres: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'],
      ps: ['voul', 'u'], fut: 'voudr', subj1: 'veuill', pp: 'voulu'
    },
    {
      inf: 'savoir', g: 3, irr: true,
      pres: ['sais', 'sais', 'sait', 'savons', 'savez', 'savent'],
      ps: ['s', 'u'], fut: 'saur', subj1: 'sach', subj2: 'sach', pp: 'su'
    },
    {
      inf: 'devoir', g: 3, irr: true,
      pres: ['dois', 'dois', 'doit', 'devons', 'devez', 'doivent'],
      ps: ['d', 'u'], fut: 'devr', pp: 'dû'
    },
    {
      inf: 'venir', g: 3, aux: 'etre', irr: true,
      pres: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'],
      ps: ['v', 'in'], fut: 'viendr', pp: 'venu'
    },
    {
      inf: 'tenir', g: 3, irr: true,
      pres: ['tiens', 'tiens', 'tient', 'tenons', 'tenez', 'tiennent'],
      ps: ['t', 'in'], fut: 'tiendr', pp: 'tenu'
    },
    {
      inf: 'prendre', g: 3, irr: true,
      pres: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'],
      ps: ['pr', 'i'], fut: 'prendr', pp: 'pris'
    },
    {
      inf: 'mettre', g: 3, irr: true,
      pres: ['mets', 'mets', 'met', 'mettons', 'mettez', 'mettent'],
      ps: ['m', 'i'], fut: 'mettr', pp: 'mis'
    },
    {
      inf: 'voir', g: 3, irr: true,
      pres: ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'],
      ps: ['v', 'i'], fut: 'verr', pp: 'vu'
    },
    {
      inf: 'partir', g: 3, aux: 'etre',
      pres: ['pars', 'pars', 'part', 'partons', 'partez', 'partent'],
      ps: ['part', 'i'], fut: 'partir', pp: 'parti'
    },
    {
      inf: 'sortir', g: 3, aux: 'etre',
      pres: ['sors', 'sors', 'sort', 'sortons', 'sortez', 'sortent'],
      ps: ['sort', 'i'], fut: 'sortir', pp: 'sorti'
    },
    {
      inf: 'dormir', g: 3,
      pres: ['dors', 'dors', 'dort', 'dormons', 'dormez', 'dorment'],
      ps: ['dorm', 'i'], fut: 'dormir', pp: 'dormi'
    },
    {
      inf: 'lire', g: 3,
      pres: ['lis', 'lis', 'lit', 'lisons', 'lisez', 'lisent'],
      ps: ['l', 'u'], fut: 'lir', pp: 'lu'
    },
    {
      inf: 'écrire', g: 3,
      pres: ['écris', 'écris', 'écrit', 'écrivons', 'écrivez', 'écrivent'],
      ps: ['écriv', 'i'], fut: 'écrir', pp: 'écrit'
    },
    {
      inf: 'boire', g: 3, irr: true,
      pres: ['bois', 'bois', 'boit', 'buvons', 'buvez', 'boivent'],
      ps: ['b', 'u'], fut: 'boir', pp: 'bu'
    },
    {
      inf: 'croire', g: 3,
      pres: ['crois', 'crois', 'croit', 'croyons', 'croyez', 'croient'],
      ps: ['cr', 'u'], fut: 'croir', pp: 'cru'
    },
    {
      inf: 'connaître', g: 3,
      pres: ['connais', 'connais', 'connaît', 'connaissons', 'connaissez', 'connaissent'],
      ps: ['conn', 'u'], fut: 'connaîtr', pp: 'connu'
    },
    {
      inf: 'vivre', g: 3,
      pres: ['vis', 'vis', 'vit', 'vivons', 'vivez', 'vivent'],
      ps: ['véc', 'u'], fut: 'vivr', pp: 'vécu'
    },
    {
      inf: 'recevoir', g: 3, irr: true,
      pres: ['reçois', 'reçois', 'reçoit', 'recevons', 'recevez', 'reçoivent'],
      ps: ['reç', 'u'], fut: 'recevr', pp: 'reçu'
    },
    {
      inf: 'ouvrir', g: 3,
      pres: ['ouvre', 'ouvres', 'ouvre', 'ouvrons', 'ouvrez', 'ouvrent'],
      ps: ['ouvr', 'i'], fut: 'ouvrir', pp: 'ouvert'
    },
    {
      inf: 'courir', g: 3,
      pres: ['cours', 'cours', 'court', 'courons', 'courez', 'courent'],
      ps: ['cour', 'u'], fut: 'courr', pp: 'couru'
    },
    {
      inf: 'mourir', g: 3, aux: 'etre', irr: true,
      pres: ['meurs', 'meurs', 'meurt', 'mourons', 'mourez', 'meurent'],
      ps: ['mour', 'u'], fut: 'mourr', pp: 'mort'
    },
    {
      inf: 'naître', g: 3, aux: 'etre', irr: true,
      pres: ['nais', 'nais', 'naît', 'naissons', 'naissez', 'naissent'],
      ps: ['naqu', 'i'], fut: 'naîtr', pp: 'né'
    },
    {
      inf: 'rendre', g: 3,
      pres: ['rends', 'rends', 'rend', 'rendons', 'rendez', 'rendent'],
      ps: ['rend', 'i'], fut: 'rendr', pp: 'rendu'
    },
    {
      inf: 'attendre', g: 3,
      pres: ['attends', 'attends', 'attend', 'attendons', 'attendez', 'attendent'],
      ps: ['attend', 'i'], fut: 'attendr', pp: 'attendu'
    },
    {
      inf: 'conduire', g: 3,
      pres: ['conduis', 'conduis', 'conduit', 'conduisons', 'conduisez', 'conduisent'],
      ps: ['conduis', 'i'], fut: 'conduir', pp: 'conduit'
    },
    {
      inf: 'peindre', g: 3,
      pres: ['peins', 'peins', 'peint', 'peignons', 'peignez', 'peignent'],
      ps: ['peign', 'i'], fut: 'peindr', pp: 'peint'
    },
    {
      inf: 'craindre', g: 3,
      pres: ['crains', 'crains', 'craint', 'craignons', 'craignez', 'craignent'],
      ps: ['craign', 'i'], fut: 'craindr', pp: 'craint'
    },
    {
      inf: 'rire', g: 3,
      pres: ['ris', 'ris', 'rit', 'rions', 'riez', 'rient'],
      ps: ['r', 'i'], fut: 'rir', pp: 'ri'
    },
    {
      inf: 'suivre', g: 3,
      pres: ['suis', 'suis', 'suit', 'suivons', 'suivez', 'suivent'],
      ps: ['suiv', 'i'], fut: 'suivr', pp: 'suivi'
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
