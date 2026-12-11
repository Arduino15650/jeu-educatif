/*
 * M Chute Libre — thème « Orthographe » (français).
 */
(function (root) {
  'use strict';
  var VB = root.VB;
  var A = 'Homophones a / à';
  var ET = 'Homophones et / est';
  var SON = 'Homophones son / sont';
  var ON = 'Homophones on / ont';
  var CES = 'Homophones ces / ses / c’est / s’est';
  var OU = 'Homophones ou / où';
  var LA = 'Homophones la / l’a / là';
  var PLUR = 'Pluriel des noms';
  var ADJ = 'Accord de l’adjectif';
  var PP = 'Accord du participe passé';
  var ER = 'Infinitif ou participe (-er / -é)';
  var DIV = 'Orthographe d’usage';

  VB.QuizTheme.register({
    id: 'fr-orthographe', lang: 'fr', order: 2,
    label: 'Orthographe', description: 'Homophones, pluriels, accords',
    panelTitle: 'Orthographe',
    items: [
      // ---------- Débutant ----------
      { lv: 1, k: A, s: 'Mon frère ___ un vélo rouge.', a: 'a', d: ['à', 'as', 'ah'], e: 'On peut dire « avait » : c’est le verbe avoir, sans accent.' },
      { lv: 1, k: A, s: 'Nous allons ___ la plage demain.', a: 'à', d: ['a', 'as', 'ha'], e: 'On ne peut pas dire « avait » : c’est la préposition à, avec un accent.' },
      { lv: 1, k: A, s: 'Elle ___ perdu ses clés.', a: 'a', d: ['à', 'as', 'ah'], e: '« Elle avait perdu » : c’est l’auxiliaire avoir.' },
      { lv: 1, k: ET, s: 'Le ciel ___ bleu ce matin.', a: 'est', d: ['et', 'es', 'ai'], e: 'On peut dire « était » : c’est le verbe être.' },
      { lv: 1, k: ET, s: 'J’ai acheté du pain ___ du lait.', a: 'et', d: ['est', 'es', 'ai'], e: 'On peut dire « et puis » : c’est la conjonction de coordination.' },
      { lv: 1, k: SON, s: 'Les enfants ___ dans le jardin.', a: 'sont', d: ['son', 'sons', 'sonts'], e: 'On peut dire « étaient » : c’est le verbe être.' },
      { lv: 1, k: SON, s: 'Paul range ___ cartable.', a: 'son', d: ['sont', 'sons', 'sa'], e: 'On peut dire « le sien » / « mon » : c’est le déterminant possessif.' },
      { lv: 1, k: ON, s: 'Mes cousins ___ gagné le match.', a: 'ont', d: ['on', 'onts', 'an'], e: 'On peut dire « avaient » : c’est le verbe avoir.' },
      { lv: 1, k: ON, s: '___ part en vacances samedi.', a: 'on', d: ['ont', 'om', 'onts'], e: 'On peut remplacer par « il » : c’est le pronom on.' },
      { lv: 1, k: OU, s: 'Tu veux du thé ___ du café ?', a: 'ou', d: ['où', 'ous', 'houx'], e: 'On peut dire « ou bien » : c’est la conjonction, sans accent.' },
      { lv: 1, k: OU, s: '___ as-tu mis mon livre ?', a: 'où', d: ['ou', 'houx', 'août'], e: 'Où indique le lieu : il prend un accent grave.' },
      { lv: 1, k: PLUR, s: 'J’ai vu deux ___ dans le pré.', a: 'chevaux', d: ['chevals', 'chevaus', 'chevauxs'], e: 'Les noms en -al font leur pluriel en -aux : un cheval, des chevaux.' },
      { lv: 1, k: PLUR, s: 'Les ___ de la ville sont fermés.', a: 'jeux', d: ['jeus', 'jeuxs', 'jeut'], e: 'Les noms en -eu prennent un x au pluriel : un jeu, des jeux.' },
      { lv: 1, k: PLUR, s: 'Il a perdu trois ___.', a: 'bijoux', d: ['bijous', 'bijouxs', 'bijou'], e: 'Sept noms en -ou prennent un x : bijou, caillou, chou, genou, hibou, joujou, pou.' },
      { lv: 1, k: ADJ, s: 'Ma grand-mère porte une robe ___.', a: 'verte', d: ['vert', 'verts', 'vertes'], e: 'L’adjectif s’accorde avec le nom : « une robe » est féminin singulier → verte.' },
      { lv: 1, k: ADJ, s: 'Ces fleurs sont très ___.', a: 'belles', d: ['beaux', 'belle', 'bels'], e: '« Fleurs » est féminin pluriel : belles.' },
      // ---------- Intermédiaire ----------
      { lv: 2, k: CES, s: '___ livres sont à moi.', a: 'Ces', d: ['Ses', 'C’est', 'S’est'], e: 'On peut dire « ces livres-là » : c’est le déterminant démonstratif.' },
      { lv: 2, k: CES, s: 'Léa a oublié ___ gants.', a: 'ses', d: ['ces', 'c’est', 's’est'], e: 'On peut dire « les siens » : c’est le déterminant possessif.' },
      { lv: 2, k: CES, s: '___ une très bonne idée.', a: 'C’est', d: ['S’est', 'Ces', 'Ses'], e: 'On peut dire « cela est » : c’est = ce + est.' },
      { lv: 2, k: CES, s: 'Il ___ trompé de chemin.', a: 's’est', d: ['c’est', 'ces', 'ses'], e: 'Verbe pronominal « se tromper » au passé composé : il s’est trompé.' },
      { lv: 2, k: LA, s: 'Pose ton sac ___, près de la porte.', a: 'là', d: ['la', 'l’a', 'l’as'], e: 'Là indique le lieu (on peut dire « ici ») : accent grave.' },
      { lv: 2, k: LA, s: 'Cette lettre, il ___ lue hier.', a: 'l’a', d: ['la', 'là', 'l’as'], e: 'On peut dire « l’avait » : le pronom l’ + le verbe avoir.' },
      { lv: 2, k: LA, s: 'Ferme ___ fenêtre, s’il te plaît.', a: 'la', d: ['là', 'l’a', 'l’as'], e: 'Devant un nom, la est l’article : « la fenêtre ».' },
      { lv: 2, k: ER, s: 'Il faut ___ la vaisselle.', a: 'laver', d: ['lavé', 'lavez', 'lavait'], e: 'Après « il faut », le verbe est à l’infinitif. Astuce : on peut dire « il faut faire ».' },
      { lv: 2, k: ER, s: 'Elle a ___ toute la journée.', a: 'travaillé', d: ['travailler', 'travaillait', 'travaillez'], e: 'Après l’auxiliaire avoir, c’est le participe passé. Astuce : on dirait « elle a vendu ».' },
      { lv: 2, k: ER, s: 'Je vais ___ mes amis ce soir.', a: 'appeler', d: ['appelé', 'appelez', 'appelais'], e: 'Après un verbe conjugué (« je vais »), on met l’infinitif : « je vais prendre ».' },
      { lv: 2, k: PLUR, s: 'Le chat chasse les ___.', a: 'souris', d: ['sourix', 'sourises', 'souri'], e: 'Les noms terminés par -s, -x ou -z ne changent pas au pluriel : une souris, des souris.' },
      { lv: 2, k: PLUR, s: 'Nous avons visité des ___ anciens.', a: 'châteaux', d: ['châteaus', 'château', 'châteauxs'], e: 'Les noms en -eau prennent un x au pluriel : des châteaux.' },
      { lv: 2, k: PLUR, s: 'Le garagiste change les ___.', a: 'pneus', d: ['pneux', 'pneu', 'pneuxs'], e: 'Exception : pneu, bleu, émeu et landau prennent un s au pluriel.' },
      { lv: 2, k: ADJ, s: 'Mes sœurs sont ___ de leur voyage.', a: 'ravies', d: ['ravis', 'ravie', 'ravi'], e: '« Mes sœurs » : féminin pluriel → ravies.' },
      { lv: 2, k: PP, s: 'Les filles sont ___ au cinéma.', a: 'allées', d: ['allé', 'allés', 'aller'], e: 'Avec être, le participe s’accorde avec le sujet : « les filles » → allées.' },
      { lv: 2, k: PP, s: 'Ma tante est ___ hier soir.', a: 'arrivée', d: ['arrivé', 'arriver', 'arrivés'], e: 'Avec être, accord avec le sujet féminin singulier : arrivée.' },
      { lv: 2, k: DIV, s: 'Il fait beau ___.', a: 'aujourd’hui', d: ['aujourdhui', 'aujour d’hui', 'aujourd’huit'], e: 'Aujourd’hui s’écrit en un mot, avec une apostrophe.' },
      // ---------- Avancé ----------
      { lv: 3, k: PP, s: 'Les pommes que j’ai ___ étaient mûres.', a: 'cueillies', d: ['cueilli', 'cueillis', 'cueillie'], e: 'Avec avoir, le participe s’accorde avec le COD placé avant : « que » = les pommes → cueillies.' },
      { lv: 3, k: PP, s: 'Elles ont ___ leurs devoirs.', a: 'fini', d: ['finies', 'finis', 'finit'], e: 'Avec avoir, pas d’accord avec le sujet. Le COD (leurs devoirs) est après : fini.' },
      { lv: 3, k: PP, s: 'Ces chansons, je les ai ___ mille fois.', a: 'entendues', d: ['entendu', 'entendus', 'entendue'], e: 'COD « les » (= ces chansons) placé avant l’auxiliaire avoir : accord au féminin pluriel.' },
      { lv: 3, k: PP, s: 'Elle s’est ___ les mains.', a: 'lavé', d: ['lavée', 'lavées', 'laver'], e: 'Le COD « les mains » est après le verbe : pas d’accord.' },
      { lv: 3, k: PP, s: 'Elle s’est ___ ce matin.', a: 'levée', d: ['levé', 'levés', 'lever'], e: '« Elle a levé qui ? se = elle » : le COD est avant, accord au féminin.' },
      { lv: 3, k: 'Quel / quelle / qu’elle', s: '___ belle surprise !', a: 'Quelle', d: ['Qu’elle', 'Quel', 'Quels'], e: 'Quelle se rapporte à « surprise » (féminin singulier). On ne peut pas dire « qu’il ».' },
      { lv: 3, k: 'Quel / quelle / qu’elle', s: 'Je crois ___ viendra demain.', a: 'qu’elle', d: ['quelle', 'quel', 'qu’elles'], e: 'On peut dire « qu’il viendra » : que + elle.' },
      { lv: 3, k: 'Leur / leurs', s: 'Je ___ ai donné mon adresse.', a: 'leur', d: ['leurs', 'leurent', 'leure'], e: 'Devant un verbe, leur est un pronom (= à eux) : il est invariable.' },
      { lv: 3, k: 'Leur / leurs', s: 'Ils ont pris ___ vélos.', a: 'leurs', d: ['leur', 'leures', 'leurt'], e: 'Devant un nom pluriel, le déterminant leurs prend un s.' },
      { lv: 3, k: 'Tout / tous / toute', s: '___ les élèves sont présents.', a: 'Tous', d: ['Tout', 'Toutes', 'Touts'], e: '« Les élèves » est masculin pluriel : tous.' },
      { lv: 3, k: 'Tout / tous / toute', s: 'Elle a mangé ___ la tarte.', a: 'toute', d: ['tout', 'tous', 'toutes'], e: '« La tarte » est féminin singulier : toute.' },
      { lv: 3, k: 'Ce / se', s: 'Il ___ promène au parc.', a: 'se', d: ['ce', 'ceux', 'ses'], e: 'Devant un verbe pronominal (se promener), on écrit se.' },
      { lv: 3, k: 'Sans / s’en / c’en', s: 'Il est parti ___ dire au revoir.', a: 'sans', d: ['s’en', 'c’en', 'cent'], e: 'Sans est une préposition (contraire de « avec »).' },
      { lv: 3, k: 'Peu / peut / peux', s: 'Tu ___ venir avec nous.', a: 'peux', d: ['peut', 'peu', 'peus'], e: 'Verbe pouvoir avec « tu » : tu peux.' },
      { lv: 3, k: DIV, s: 'Il pleut : prends ton ___.', a: 'parapluie', d: ['paraplui', 'parapluit', 'para-pluie'], e: 'Parapluie s’écrit en un seul mot et se termine par un e muet, comme pluie.' },
      // ---------- Expert ----------
      { lv: 4, k: PP, s: 'Les efforts qu’il a ___ ont payé.', a: 'fournis', d: ['fourni', 'fournies', 'fournit'], e: 'COD « qu’ » (= les efforts, masculin pluriel) placé avant avoir : fournis.' },
      { lv: 4, k: PP, s: 'Les heures qu’il a ___ ont paru longues.', a: 'dormi', d: ['dormies', 'dormis', 'dormie'], e: '« Qu’ » est complément de durée, pas COD (dormir n’a pas de COD) : pas d’accord.' },
      { lv: 4, k: PP, s: 'Elles se sont ___ des cadeaux.', a: 'offert', d: ['offertes', 'offerts', 'offerte'], e: 'Le COD « des cadeaux » est après le verbe ; se = à elles (COI) : pas d’accord.' },
      { lv: 4, k: PP, s: 'Elles se sont ___ toute la soirée.', a: 'parlé', d: ['parlées', 'parlés', 'parlée'], e: 'On parle à quelqu’un : se est COI, pas COD. Le participe reste invariable.' },
      { lv: 4, k: PP, s: 'La chanteuse que j’ai ___ chanter était superbe.', a: 'entendue', d: ['entendu', 'entendues', 'entendus'], e: 'C’est la chanteuse qui chante : le COD fait l’action de l’infinitif, on accorde.' },
      { lv: 4, k: PP, s: 'La chanson que j’ai ___ chanter était superbe.', a: 'entendu', d: ['entendue', 'entendues', 'entendus'], e: 'La chanson ne chante pas : elle est chantée. Le COD ne fait pas l’action, pas d’accord.' },
      { lv: 4, k: 'Accord de « demi »', s: 'Il est arrivé à midi et ___.', a: 'demi', d: ['demie', 'demis', 'demies'], e: 'Midi est masculin : midi et demi.' },
      { lv: 4, k: 'Accord de « demi »', s: 'J’ai attendu une ___-heure.', a: 'demi', d: ['demie', 'demis', 'démi'], e: 'Placé devant le nom, demi est invariable et suivi d’un trait d’union.' },
      { lv: 4, k: 'Accord des couleurs', s: 'Elle porte des chaussures ___.', a: 'marron', d: ['marrons', 'marronnes', 'marronne'], e: 'Les adjectifs de couleur venant d’un nom (marron, orange) sont invariables.' },
      { lv: 4, k: 'Accord des couleurs', s: 'Il a les yeux bleu ___.', a: 'clair', d: ['clairs', 'claire', 'claires'], e: 'Couleur composée (bleu clair) : les deux mots restent invariables.' },
      { lv: 4, k: 'Accord de « même »', s: 'Ils l’ont construit eux-___.', a: 'mêmes', d: ['même', 'mêmmes', 'mème'], e: 'Après un pronom pluriel, même s’accorde : eux-mêmes.' },
      { lv: 4, k: 'Quoique / quoi que', s: '___ tu fasses, je t’aiderai.', a: 'Quoi que', d: ['Quoique', 'Quoi-que', 'Quoiqu’'], e: 'En deux mots = « quelle que soit la chose que ». Quoique (en un mot) = bien que.' },
      { lv: 4, k: 'Quelque / quel que', s: '___ soient tes raisons, reste poli.', a: 'Quelles que', d: ['Quelques', 'Quelle que', 'Quels que'], e: 'Devant le verbe être : quel que en deux mots, accordé avec le sujet (raisons, féminin pluriel).' },
      { lv: 4, k: 'Pluriel des noms composés', s: 'J’ai acheté deux ___.', a: 'tire-bouchons', d: ['tires-bouchons', 'tire-bouchon', 'tires-bouchon'], e: 'Verbe + nom : le verbe ne s’accorde jamais, le nom prend la marque du pluriel.' },
      { lv: 4, k: DIV, s: 'Il a fait preuve d’une grande ___.', a: 'abnégation', d: ['abnégassion', 'abnegation', 'abnégations'], e: 'Abnégation : le sacrifice de soi. Suffixe -tion, accent aigu sur le é.' }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
