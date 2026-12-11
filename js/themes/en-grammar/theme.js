/*
 * M Chute Libre — theme "Grammar" (English).
 */
(function (root) {
  'use strict';
  var VB = root.VB;
  var ART = 'Articles';
  var PREP = 'Prepositions';
  var PRON = 'Pronouns';
  var COMP = 'Comparatives';
  var QUANT = 'Quantifiers';
  var QUES = 'Questions';
  var MOD = 'Modal verbs';
  var COND = 'Conditionals';
  var REL = 'Relative pronouns';
  var PASS = 'Passive voice';
  var REP = 'Reported speech';

  VB.QuizTheme.register({
    id: 'en-grammar', lang: 'en', order: 3,
    label: 'Grammar', description: 'Articles, prepositions, conditionals',
    panelTitle: 'Grammar',
    items: [
      // ---------- Beginner ----------
      { lv: 1, k: ART, s: 'I have ___ apple.', a: 'an', d: ['a', 'the', 'some'], e: 'Use an before a vowel sound: an apple, an hour.' },
      { lv: 1, k: ART, s: 'She is ___ teacher.', a: 'a', d: ['an', 'the', 'some'], e: 'Jobs take a / an: she is a teacher.' },
      { lv: 1, k: ART, s: '___ sun is very hot today.', a: 'The', d: ['A', 'An', 'Some'], e: 'There is only one sun: use the.' },
      { lv: 1, k: PREP, s: 'My birthday is ___ May.', a: 'in', d: ['on', 'at', 'to'], e: 'In + months, years, seasons: in May, in 2025.' },
      { lv: 1, k: PREP, s: 'See you ___ Monday!', a: 'on', d: ['in', 'at', 'to'], e: 'On + days and dates: on Monday, on 5th June.' },
      { lv: 1, k: PREP, s: 'The film starts ___ 8 o’clock.', a: 'at', d: ['in', 'on', 'to'], e: 'At + clock times: at 8 o’clock, at noon.' },
      { lv: 1, k: PRON, s: 'This is my sister. ___ is ten.', a: 'She', d: ['Her', 'He', 'Hers'], e: 'She is the subject pronoun (she is ten).' },
      { lv: 1, k: PRON, s: 'I like Tom. I play with ___.', a: 'him', d: ['he', 'his', 'her'], e: 'After a verb or a preposition, use the object pronoun: him.' },
      { lv: 1, k: QUES, s: '___ old are you?', a: 'How', d: ['What', 'Who', 'Where'], e: 'How old asks about age.' },
      { lv: 1, k: QUES, s: '___ do you live?', a: 'Where', d: ['What', 'When', 'Who'], e: 'Where asks about a place.' },
      { lv: 1, k: QUANT, s: 'There ___ two cats on the sofa.', a: 'are', d: ['is', 'am', 'be'], e: 'There are + plural noun (two cats).' },
      { lv: 1, k: 'Possessives', s: 'This is ___ bag. (= the bag of Anna)', a: 'Anna’s', d: ['Annas', 'Anna', 'Annas’'], e: 'Possession: name + ’s → Anna’s bag.' },
      // ---------- Intermediate ----------
      { lv: 2, k: COMP, s: 'An elephant is ___ than a mouse.', a: 'bigger', d: ['more big', 'biggest', 'bigest'], e: 'Short adjective: + -er (and double the consonant): big → bigger.' },
      { lv: 2, k: COMP, s: 'This book is ___ than that one.', a: 'more interesting', d: ['interestinger', 'most interesting', 'more interested'], e: 'Long adjective: more + adjective.' },
      { lv: 2, k: COMP, s: 'It is the ___ day of the year.', a: 'hottest', d: ['hotest', 'most hot', 'hotter'], e: 'Superlative of a short adjective: the + -est → the hottest.' },
      { lv: 2, k: COMP, s: 'My marks are ___ than yours.', a: 'better', d: ['gooder', 'more good', 'best'], e: 'Irregular: good → better → the best.' },
      { lv: 2, k: QUANT, s: 'How ___ money do you have?', a: 'much', d: ['many', 'lot', 'few'], e: 'Money is uncountable: how much.' },
      { lv: 2, k: QUANT, s: 'How ___ friends do you have?', a: 'many', d: ['much', 'lot', 'little'], e: 'Friends is countable and plural: how many.' },
      { lv: 2, k: QUANT, s: 'Is there ___ milk left?', a: 'any', d: ['some', 'many', 'a'], e: 'In questions and negatives, use any.' },
      { lv: 2, k: MOD, s: 'You ___ wear a seatbelt. It’s the law.', a: 'must', d: ['can', 'might', 'would'], e: 'Must expresses an obligation.' },
      { lv: 2, k: MOD, s: 'You ___ eat so much sugar.', a: 'shouldn’t', d: ['mustn’t to', 'don’t should', 'shouldn’t to'], e: 'Should / shouldn’t give advice and are followed by the base form (no to).' },
      { lv: 2, k: QUES, s: '___ you like pizza?', a: 'Do', d: ['Are', 'Does', 'Have'], e: 'Present simple question: Do + you + base verb.' },
      { lv: 2, k: QUES, s: '___ she speak Spanish?', a: 'Does', d: ['Do', 'Is', 'Has'], e: 'With he / she / it, the auxiliary is does.' },
      { lv: 2, k: PRON, s: 'This pen is not mine; it’s ___.', a: 'yours', d: ['your', 'you', 'your’s'], e: 'Possessive pronoun: mine, yours, his, hers, ours, theirs (no apostrophe).' },
      { lv: 2, k: 'Question tags', s: 'It’s cold today, ___ it?', a: 'isn’t', d: ['is', 'doesn’t', 'wasn’t'], e: 'Positive sentence → negative tag with the same auxiliary: it’s …, isn’t it?' },
      // ---------- Advanced ----------
      { lv: 3, k: COND, s: 'If it rains, we ___ at home.', a: 'will stay', d: ['would stay', 'stayed', 'stay will'], e: 'First conditional: if + present, will + base verb.' },
      { lv: 3, k: COND, s: 'If I ___ rich, I would travel.', a: 'were', d: ['am', 'will be', 'would be'], e: 'Second conditional: if + past (were for all subjects), would + base verb.' },
      { lv: 3, k: COND, s: 'If you heat ice, it ___.', a: 'melts', d: ['will melted', 'melted', 'would melt'], e: 'Zero conditional (a general truth): if + present, present.' },
      { lv: 3, k: REL, s: 'The man ___ lives next door is a pilot.', a: 'who', d: ['which', 'whose', 'where'], e: 'Who refers to people.' },
      { lv: 3, k: REL, s: 'This is the house ___ I was born.', a: 'where', d: ['which', 'who', 'whose'], e: 'Where refers to a place.' },
      { lv: 3, k: REL, s: 'That’s the girl ___ dog bit me.', a: 'whose', d: ['who’s', 'which', 'whom'], e: 'Whose shows possession (her dog).' },
      { lv: 3, k: PASS, s: 'This bridge ___ in 1900.', a: 'was built', d: ['built', 'is build', 'was build'], e: 'Passive: be + past participle (build → built).' },
      { lv: 3, k: PASS, s: 'English ___ all over the world.', a: 'is spoken', d: ['speaks', 'is speak', 'is spoke'], e: 'Present passive: is / are + past participle (spoken).' },
      { lv: 3, k: 'Gerund or infinitive', s: 'I enjoy ___ to music.', a: 'listening', d: ['to listen', 'listen', 'listened'], e: 'Enjoy is followed by the -ing form.' },
      { lv: 3, k: 'Gerund or infinitive', s: 'She decided ___ a new job.', a: 'to find', d: ['finding', 'find', 'found'], e: 'Decide is followed by to + infinitive.' },
      { lv: 3, k: 'Used to', s: 'I ___ live in Paris, but now I live in Lyon.', a: 'used to', d: ['use to', 'am used to', 'was used'], e: 'Used to + base verb: a past habit or state that is no longer true.' },
      { lv: 3, k: PREP, s: 'She is good ___ maths.', a: 'at', d: ['in', 'on', 'for'], e: 'Good at + subject or activity.' },
      // ---------- Expert ----------
      { lv: 4, k: COND, s: 'If I had known, I ___ you.', a: 'would have told', d: ['would tell', 'had told', 'will have told'], e: 'Third conditional: if + past perfect, would have + past participle.' },
      { lv: 4, k: COND, s: 'I wish I ___ more time.', a: 'had', d: ['have', 'would have', 'will have'], e: 'Wish about the present: wish + past simple.' },
      { lv: 4, k: COND, s: '___ you need help, call me.', a: 'Should', d: ['Would', 'Had', 'Were'], e: 'Inversion: Should you need help = If you need help.' },
      { lv: 4, k: 'Inversion', s: 'Never ___ such a beautiful view.', a: 'have I seen', d: ['I have seen', 'I saw', 'seen I have'], e: 'After a negative adverb at the start (never, rarely), invert subject and auxiliary.' },
      { lv: 4, k: REP, s: '“I am tired.” → She said she ___ tired.', a: 'was', d: ['is', 'were', 'has been'], e: 'Reported speech with a past reporting verb: present → past (am → was).' },
      { lv: 4, k: REP, s: '“I will call.” → He said he ___ call.', a: 'would', d: ['will', 'shall', 'should have'], e: 'Reported speech: will → would.' },
      { lv: 4, k: REP, s: '“Where do you live?” → She asked me where I ___.', a: 'lived', d: ['did live', 'do live', 'live'], e: 'Reported question: normal word order, no do / did, and backshift (live → lived).' },
      { lv: 4, k: PASS, s: 'The results ___ tomorrow.', a: 'will be announced', d: ['will announce', 'will been announced', 'are announce'], e: 'Future passive: will be + past participle.' },
      { lv: 4, k: PASS, s: 'I had my car ___ yesterday.', a: 'repaired', d: ['repair', 'to repair', 'repairing'], e: 'Causative: have something + past participle (someone else did it).' },
      { lv: 4, k: MOD, s: 'He ___ be at home: the lights are on.', a: 'must', d: ['can’t', 'should to', 'mustn’t'], e: 'Must expresses a logical deduction (I’m sure he is).' },
      { lv: 4, k: MOD, s: 'She ___ have left; her coat is still here.', a: 'can’t', d: ['must', 'should', 'would'], e: 'Can’t have + past participle: we are sure something did not happen.' },
      { lv: 4, k: 'Subjunctive', s: 'I suggest that he ___ early.', a: 'leave', d: ['left', 'to leave', 'leaving'], e: 'After suggest / insist that, formal English uses the base form (subjunctive): that he leave.' }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
