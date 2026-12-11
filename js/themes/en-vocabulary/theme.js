/*
 * M Chute Libre — theme "Vocabulary" (English).
 */
(function (root) {
  'use strict';
  var VB = root.VB;
  var SYN = 'Synonyms';
  var ANT = 'Opposites';
  var TOPIC = 'Everyday words';
  var PHR = 'Phrasal verbs';
  var FF = 'False friends';
  var COLL = 'Collocations';
  var IDI = 'Idioms';
  var MEAN = 'Word meaning';

  VB.QuizTheme.register({
    id: 'en-vocabulary', lang: 'en', order: 4,
    label: 'Vocabulary', description: 'Everyday words, phrasal verbs, idioms',
    panelTitle: 'Vocabulary',
    items: [
      // ---------- Beginner ----------
      { lv: 1, k: TOPIC, s: 'We sleep in the ___.', a: 'bedroom', d: ['kitchen', 'garage', 'garden'], e: 'The bedroom is the room where you sleep.' },
      { lv: 1, k: TOPIC, s: 'A ___ works in a hospital.', a: 'nurse', d: ['baker', 'farmer', 'pilot'], e: 'Nurses and doctors work in hospitals.' },
      { lv: 1, k: TOPIC, s: 'The day after Monday is ___.', a: 'Tuesday', d: ['Thursday', 'Sunday', 'Wednesday'], e: 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.' },
      { lv: 1, k: TOPIC, s: 'I drink orange ___ for breakfast.', a: 'juice', d: ['bread', 'cheese', 'soup'], e: 'You drink juice; you eat bread and cheese.' },
      { lv: 1, k: TOPIC, s: 'Your mother’s brother is your ___.', a: 'uncle', d: ['cousin', 'nephew', 'aunt'], e: 'Uncle = the brother of your mother or father. Aunt = their sister.' },
      { lv: 1, k: ANT, s: 'The opposite of “cheap” is…', q: 'Choose the word', a: 'expensive', d: ['small', 'free', 'easy'], e: 'Cheap (low price) ≠ expensive (high price).' },
      { lv: 1, k: ANT, s: 'The opposite of “early” is…', q: 'Choose the word', a: 'late', d: ['soon', 'fast', 'first'], e: 'Early ≠ late.' },
      { lv: 1, k: ANT, s: 'The opposite of “heavy” is…', q: 'Choose the word', a: 'light', d: ['big', 'strong', 'soft'], e: 'Heavy ≠ light.' },
      { lv: 1, k: SYN, s: 'This film is very funny.', q: 'Synonym of “funny”?', a: 'amusing', d: ['sad', 'boring', 'scary'], e: 'Funny = amusing: it makes you laugh.' },
      { lv: 1, k: SYN, s: 'She is a big fan.', q: 'Synonym of “big”?', a: 'large', d: ['tiny', 'thin', 'short'], e: 'Big = large.' },
      { lv: 1, k: FF, s: '“Library” in French is…', q: 'Choose the word', a: 'bibliothèque', d: ['librairie', 'laboratoire', 'liberté'], e: 'False friend: library = bibliothèque. A bookshop = une librairie.' },
      { lv: 1, k: COLL, s: 'Can you ___ me a favour?', a: 'do', d: ['make', 'give', 'take'], e: 'We say “do someone a favour”.' },
      // ---------- Intermediate ----------
      { lv: 2, k: PHR, s: 'Please ___ the light, it’s dark.', a: 'turn on', d: ['turn off', 'turn up', 'turn down'], e: 'Turn on = make a light or machine start working.' },
      { lv: 2, k: PHR, s: 'I’m ___ my keys. Have you seen them?', a: 'looking for', d: ['looking after', 'looking at', 'looking up'], e: 'Look for = search. Look after = take care of.' },
      { lv: 2, k: PHR, s: 'Never ___! Keep trying.', a: 'give up', d: ['give in', 'give out', 'give back'], e: 'Give up = stop trying.' },
      { lv: 2, k: PHR, s: 'I ___ at 7 every morning.', a: 'get up', d: ['get on', 'get off', 'get over'], e: 'Get up = leave your bed.' },
      { lv: 2, k: COLL, s: 'Don’t ___ a mistake!', a: 'make', d: ['do', 'have', 'take'], e: 'We say “make a mistake”, “make a decision”, “make noise”.' },
      { lv: 2, k: COLL, s: 'Let’s ___ a break.', a: 'take', d: ['do', 'make', 'put'], e: 'We say “take a break”, “take a photo”, “take a shower”.' },
      { lv: 2, k: FF, s: '“Actually” means…', q: 'Choose the meaning', a: 'in fact', d: ['currently', 'nowadays', 'at present'], e: 'False friend: actually = en fait. Actuellement = currently.' },
      { lv: 2, k: FF, s: '“Sensible” means…', q: 'Choose the meaning', a: 'raisonnable', d: ['sensuel', 'émotif', 'sentimental'], e: 'False friend: sensible = raisonnable. “Sensible” in French = sensitive.' },
      { lv: 2, k: SYN, s: 'The exam was very difficult.', q: 'Synonym of “difficult”?', a: 'hard', d: ['easy', 'long', 'quick'], e: 'Difficult = hard.' },
      { lv: 2, k: ANT, s: 'The opposite of “generous” is…', q: 'Choose the word', a: 'mean', d: ['kind', 'rich', 'polite'], e: 'Generous ≠ mean (stingy).' },
      { lv: 2, k: MEAN, s: 'A “journey” is…', q: 'Choose the meaning', a: 'a trip', d: ['a day', 'a newspaper', 'a job'], e: 'A journey = a trip from one place to another (not “une journée”).' },
      { lv: 2, k: IDI, s: '“It’s raining cats and dogs” means…', q: 'Choose the meaning', a: 'it’s raining hard', d: ['animals are wet', 'it’s very cold', 'it’s sunny'], e: 'Idiom: it’s raining very heavily.' },
      // ---------- Advanced ----------
      { lv: 3, k: PHR, s: 'We’ve ___ milk. Can you buy some?', a: 'run out of', d: ['run into', 'run over', 'run away'], e: 'Run out of = have none left.' },
      { lv: 3, k: PHR, s: 'I can’t ___ his rudeness any more.', a: 'put up with', d: ['put off', 'put on', 'put away'], e: 'Put up with = tolerate.' },
      { lv: 3, k: PHR, s: 'The meeting was ___ until Friday.', a: 'put off', d: ['put out', 'put up', 'put on'], e: 'Put off = postpone.' },
      { lv: 3, k: PHR, s: 'She ___ her mother: same eyes, same smile.', a: 'takes after', d: ['takes off', 'takes up', 'takes over'], e: 'Take after = look or behave like an older relative.' },
      { lv: 3, k: FF, s: '“Eventually” means…', q: 'Choose the meaning', a: 'in the end', d: ['possibly', 'maybe', 'if needed'], e: 'False friend: eventually = finalement. Éventuellement = possibly.' },
      { lv: 3, k: FF, s: '“To pretend” means…', q: 'Choose the meaning', a: 'faire semblant', d: ['prétendre', 'prévoir', 'préparer'], e: 'False friend: to pretend = faire semblant. Prétendre = to claim.' },
      { lv: 3, k: SYN, s: 'He was furious.', q: 'Synonym of “furious”?', a: 'livid', d: ['calm', 'jealous', 'tired'], e: 'Furious = livid = extremely angry.' },
      { lv: 3, k: SYN, s: 'This rule is compulsory.', q: 'Synonym of “compulsory”?', a: 'mandatory', d: ['optional', 'useless', 'temporary'], e: 'Compulsory = mandatory = obligatory.' },
      { lv: 3, k: IDI, s: '“A piece of cake” means…', q: 'Choose the meaning', a: 'something easy', d: ['a dessert', 'a small part', 'a reward'], e: 'Idiom: a piece of cake = very easy.' },
      { lv: 3, k: IDI, s: '“To break the ice” means…', q: 'Choose the meaning', a: 'start a talk', d: ['be clumsy', 'go skating', 'end a friendship'], e: 'Break the ice = make people feel relaxed and start talking.' },
      { lv: 3, k: COLL, s: 'There was ___ traffic this morning.', a: 'heavy', d: ['strong', 'fat', 'thick'], e: 'Collocation: we say heavy traffic, heavy rain.' },
      { lv: 3, k: MEAN, s: 'A “bargain” is…', q: 'Choose the meaning', a: 'a good deal', d: ['a boat', 'a fight', 'a debt'], e: 'A bargain = something bought cheaply, a good deal.' },
      // ---------- Expert ----------
      { lv: 4, k: MEAN, s: 'Her excuse was rather “far-fetched”.', q: 'Meaning?', a: 'hard to believe', d: ['very old', 'well prepared', 'very short'], e: 'Far-fetched = unlikely, hard to believe.' },
      { lv: 4, k: MEAN, s: 'He is a “meticulous” worker.', q: 'Meaning?', a: 'very careful', d: ['very fast', 'lazy', 'noisy'], e: 'Meticulous = paying great attention to detail.' },
      { lv: 4, k: MEAN, s: 'The town was “deserted”.', q: 'Meaning?', a: 'empty', d: ['crowded', 'destroyed', 'sandy'], e: 'Deserted = with nobody in it.' },
      { lv: 4, k: MEAN, s: 'His tone was “sarcastic”.', q: 'Meaning?', a: 'mocking', d: ['sincere', 'friendly', 'shy'], e: 'Sarcastic = saying the opposite of what you mean, to mock.' },
      { lv: 4, k: FF, s: '“Deception” means…', q: 'Choose the meaning', a: 'tromperie', d: ['déception', 'décision', 'réception'], e: 'False friend: deception = tromperie. Déception = disappointment.' },
      { lv: 4, k: FF, s: '“To attend” a class means…', q: 'Choose the meaning', a: 'assister à', d: ['attendre', 'atteindre', 'entendre'], e: 'False friend: attend = assister à. Attendre = to wait.' },
      { lv: 4, k: IDI, s: '“To let the cat out of the bag” means…', q: 'Choose the meaning', a: 'reveal a secret', d: ['free an animal', 'go shopping', 'make a mess'], e: 'Idiom: let the cat out of the bag = reveal a secret by accident.' },
      { lv: 4, k: IDI, s: '“To bite off more than you can chew” means…', q: 'Choose the meaning', a: 'take on too much', d: ['eat too fast', 'be very hungry', 'talk too much'], e: 'Idiom: try to do more than you are able to.' },
      { lv: 4, k: IDI, s: '“Once in a blue moon” means…', q: 'Choose the meaning', a: 'very rarely', d: ['every month', 'at night', 'very quickly'], e: 'Idiom: once in a blue moon = almost never.' },
      { lv: 4, k: PHR, s: 'The plane ___ at 6 a.m.', a: 'took off', d: ['took up', 'took over', 'took in'], e: 'Take off (for a plane) = leave the ground.' },
      { lv: 4, k: PHR, s: 'Let’s ___ the details of the plan.', a: 'go over', d: ['go off', 'go out', 'go by'], e: 'Go over = examine or review carefully.' },
      { lv: 4, k: COLL, s: 'She has a ___ knowledge of history.', a: 'thorough', d: ['through', 'though', 'thought'], e: 'Thorough = complete and careful. Do not confuse with through, though, thought.' }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
