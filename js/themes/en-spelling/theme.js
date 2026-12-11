/*
 * M Chute Libre — theme "Spelling" (English).
 */
(function (root) {
  'use strict';
  var VB = root.VB;
  var HOM = 'Homophones';
  var PLU = 'Plurals';
  var SUF = 'Adding endings';
  var TRICKY = 'Tricky words';
  var IE = 'ie or ei';
  var CONT = 'Apostrophes';

  VB.QuizTheme.register({
    id: 'en-spelling', lang: 'en', order: 2,
    label: 'Spelling', description: 'Homophones, plurals, tricky words',
    panelTitle: 'Spell it',
    items: [
      // ---------- Beginner ----------
      { lv: 1, k: HOM, s: 'I can see ___ house from here.', a: 'their', d: ['there', 'they’re', 'thier'], e: 'Their = belonging to them (their house).' },
      { lv: 1, k: HOM, s: 'Put the box over ___.', a: 'there', d: ['their', 'they’re', 'ther'], e: 'There = in that place (here / there).' },
      { lv: 1, k: HOM, s: '___ going to the park.', a: 'They’re', d: ['Their', 'There', 'Theyre'], e: 'They’re = they are.' },
      { lv: 1, k: HOM, s: 'I have ___ brothers.', a: 'two', d: ['to', 'too', 'tow'], e: 'Two is the number 2.' },
      { lv: 1, k: HOM, s: 'This tea is ___ hot.', a: 'too', d: ['to', 'two', 'tooo'], e: 'Too = very / also (too hot, me too).' },
      { lv: 1, k: HOM, s: 'Can you ___ the bird?', a: 'see', d: ['sea', 'se', 'cee'], e: 'See = look with your eyes. The sea is water.' },
      { lv: 1, k: HOM, s: 'I ___ a new bike yesterday.', a: 'bought', d: ['brought', 'baught', 'boght'], e: 'Bought is the past of buy. Brought is the past of bring.' },
      { lv: 1, k: PLU, s: 'There are three ___ on the table.', a: 'boxes', d: ['boxs', 'boxies', 'boxen'], e: 'After -s, -x, -z, -ch and -sh, add -es: box → boxes.' },
      { lv: 1, k: PLU, s: 'I saw two ___ in the garden.', a: 'babies', d: ['babys', 'babyes', 'babis'], e: 'Consonant + y → -ies: baby → babies.' },
      { lv: 1, k: PLU, s: 'The ___ are playing.', a: 'children', d: ['childs', 'childrens', 'childes'], e: 'Child has an irregular plural: children.' },
      { lv: 1, k: PLU, s: 'Brush your ___ every day.', a: 'teeth', d: ['tooths', 'teeths', 'toothes'], e: 'Tooth has an irregular plural: teeth.' },
      { lv: 1, k: TRICKY, s: 'I go to school on ___.', a: 'Monday', d: ['monday', 'Mondey', 'Munday'], e: 'Days of the week always start with a capital letter: Monday.' },
      { lv: 1, k: TRICKY, s: 'She is my best ___.', a: 'friend', d: ['freind', 'frend', 'friand'], e: 'Friend: i before e. Remember “a FRIEND to the END”.' },
      // ---------- Intermediate ----------
      { lv: 2, k: HOM, s: '___ your coat. It’s cold.', a: 'Wear', d: ['Where', 'Were', 'Ware'], e: 'Wear = put on clothes. Where = which place.' },
      { lv: 2, k: HOM, s: 'I don’t know ___ to go.', a: 'where', d: ['wear', 'were', 'whear'], e: 'Where asks about a place.' },
      { lv: 2, k: HOM, s: 'I don’t know ___ it will rain.', a: 'whether', d: ['weather', 'wether', 'whither'], e: 'Whether = if. Weather = rain, sun, wind…' },
      { lv: 2, k: HOM, s: 'Can you ___ me?', a: 'hear', d: ['here', 'heer', 'hare'], e: 'Hear = listen with your ears. Here = this place.' },
      { lv: 2, k: HOM, s: 'The dog wagged ___ tail.', a: 'its', d: ['it’s', 'its’', 'it is'], e: 'Its = belonging to it (no apostrophe). It’s = it is.' },
      { lv: 2, k: HOM, s: '___ raining again!', a: 'It’s', d: ['Its', 'Its’', 'It'], e: 'It’s = it is.' },
      { lv: 2, k: SUF, s: 'She is ___ in the river.', a: 'swimming', d: ['swiming', 'swimmming', 'swimeing'], e: 'Short word ending consonant-vowel-consonant: double the last letter (swim → swimming).' },
      { lv: 2, k: SUF, s: 'He is ___ a cake.', a: 'making', d: ['makeing', 'makking', 'makin'], e: 'Drop the silent e before -ing: make → making.' },
      { lv: 2, k: SUF, s: 'She ___ to the station.', a: 'hurried', d: ['hurryed', 'hurryd', 'huried'], e: 'Consonant + y → -ied: hurry → hurried.' },
      { lv: 2, k: SUF, s: 'This is the ___ day of my life!', a: 'happiest', d: ['happyest', 'happest', 'happiist'], e: 'Consonant + y → i before -est: happy → happiest.' },
      { lv: 2, k: PLU, s: 'Autumn ___ are falling.', a: 'leaves', d: ['leafs', 'leafes', 'leavs'], e: 'Many words in -f / -fe → -ves: leaf → leaves, knife → knives.' },
      { lv: 2, k: PLU, s: 'We bought some ___.', a: 'tomatoes', d: ['tomatos', 'tomatoe', 'tomatoies'], e: 'Some words in -o add -es: tomato → tomatoes, potato → potatoes.' },
      { lv: 2, k: IE, s: 'I ___ you.', a: 'believe', d: ['beleive', 'belive', 'beleave'], e: 'i before e except after c: believe.' },
      // ---------- Advanced ----------
      { lv: 3, k: IE, s: 'Did you ___ my letter?', a: 'receive', d: ['recieve', 'receeve', 'resieve'], e: 'i before e except after c: receive.' },
      { lv: 3, k: IE, s: 'The ___ was very high.', a: 'ceiling', d: ['cieling', 'celing', 'seiling'], e: 'After c, write ei: ceiling.' },
      { lv: 3, k: IE, s: 'I like my ___.', a: 'neighbour', d: ['nieghbour', 'neighbur', 'naybour'], e: 'Neighbour: ei sounding like “ay” (also weigh, eight). US spelling: neighbor.' },
      { lv: 3, k: TRICKY, s: 'It was a ___ decision.', a: 'necessary', d: ['neccessary', 'necesary', 'neccesary'], e: 'Necessary: one Collar and two Sleeves → one c, two s.' },
      { lv: 3, k: TRICKY, s: 'I’ll see you ___.', a: 'tomorrow', d: ['tommorow', 'tommorrow', 'tomorow'], e: 'Tomorrow: one m, two r.' },
      { lv: 3, k: TRICKY, s: 'She sent me a ___ message.', a: 'separate', d: ['seperate', 'separete', 'seprate'], e: 'There is “a rat” in sep-A-RAT-e.' },
      { lv: 3, k: TRICKY, s: 'This is ___ good news!', a: 'definitely', d: ['definately', 'definitly', 'defenitely'], e: 'Definitely comes from finite: de-FINITE-ly.' },
      { lv: 3, k: TRICKY, s: 'We stayed in a nice ___.', a: 'accommodation', d: ['accomodation', 'acommodation', 'accommadation'], e: 'Accommodation: double c and double m.' },
      { lv: 3, k: SUF, s: 'The film was ___.', a: 'unforgettable', d: ['unforgetable', 'inforgettable', 'unforgettible'], e: 'forget + -able: double the t. Negative prefix un-.' },
      { lv: 3, k: SUF, s: 'The accident ___ last night.', a: 'occurred', d: ['occured', 'ocurred', 'occurrd'], e: 'Stress on the last syllable (oc-CUR): double the r → occurred.' },
      { lv: 3, k: CONT, s: 'Those are the ___ toys.', a: 'children’s', d: ['childrens’', 'childrens', 'childrens’s'], e: 'Irregular plural not ending in s: add ’s → children’s.' },
      { lv: 3, k: CONT, s: 'The two ___ bags are red.', a: 'girls’', d: ['girl’s', 'girls', 'girls’s'], e: 'Plural ending in s: add only the apostrophe → the girls’ bags.' },
      // ---------- Expert ----------
      { lv: 4, k: TRICKY, s: 'It was an ___ situation.', a: 'embarrassing', d: ['embarassing', 'embarrasing', 'embarasing'], e: 'Embarrassing: double r and double s.' },
      { lv: 4, k: TRICKY, s: 'Good ___ is the key.', a: 'conscience', d: ['concience', 'consience', 'conscence'], e: 'Conscience: con + science.' },
      { lv: 4, k: TRICKY, s: 'This is a ___ of my rights.', a: 'privilege', d: ['priviledge', 'privelege', 'privilige'], e: 'Privilege: no d, two i and two e (pri-vi-lege).' },
      { lv: 4, k: TRICKY, s: 'The ___ was a huge success.', a: 'millennium', d: ['millenium', 'milennium', 'millenniam'], e: 'Millennium: double l and double n (mille + annus).' },
      { lv: 4, k: TRICKY, s: 'He is very ___ at chess.', a: 'conscientious', d: ['consciencious', 'conscientous', 'consientious'], e: 'Conscientious = careful: con-sci-en-tious.' },
      { lv: 4, k: HOM, s: 'The new rule will ___ everyone.', a: 'affect', d: ['effect', 'afect', 'affekt'], e: 'Affect is usually the verb; effect is usually the noun (a good effect).' },
      { lv: 4, k: HOM, s: 'Please ___ my apologies.', a: 'accept', d: ['except', 'acept', 'axcept'], e: 'Accept = receive / agree. Except = apart from.' },
      { lv: 4, k: HOM, s: 'The doctor gave her good ___.', a: 'advice', d: ['advise', 'advize', 'advyce'], e: 'Advice (noun, with c); advise (verb, with s), like practice / practise in British English.' },
      { lv: 4, k: HOM, s: 'Stand still: be ___!', a: 'stationary', d: ['stationery', 'stationnary', 'stationairy'], e: 'Stationary = not moving. Stationery = pens and paper (e for envelope).' },
      { lv: 4, k: SUF, s: 'His help was ___.', a: 'indispensable', d: ['indispensible', 'undispensable', 'indespensable'], e: 'Indispensable ends in -able.' },
      { lv: 4, k: SUF, s: 'This rule is not ___.', a: 'negotiable', d: ['negociable', 'negotiible', 'negotiatable'], e: 'negotiate → negotiable (drop -ate, add -able). Not “negociable” as in French!' },
      { lv: 4, k: PLU, s: 'Scientists study these ___.', a: 'phenomena', d: ['phenomenons', 'phenomenas', 'phenomenon'], e: 'Phenomenon (Greek origin) has the plural phenomena.' },
      { lv: 4, k: PLU, s: 'The two main ___ were rejected.', a: 'hypotheses', d: ['hypothesis', 'hypothesises', 'hypothesi'], e: 'Words in -is → -es in the plural: hypothesis → hypotheses, crisis → crises.' }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
