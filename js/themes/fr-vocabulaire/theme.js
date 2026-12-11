/*
 * M Chute Libre — thème « Vocabulaire » (français).
 */
(function (root) {
  'use strict';
  var VB = root.VB;
  var SYN = 'Synonymes';
  var ANT = 'Contraires';
  var FAM = 'Familles de mots';
  var PREF = 'Préfixes et suffixes';
  var SENS = 'Sens des mots';
  var EXPR = 'Expressions';
  var PAR = 'Paronymes';

  VB.QuizTheme.register({
    id: 'fr-vocabulaire', lang: 'fr', order: 5,
    label: 'Vocabulaire', description: 'Synonymes, familles de mots, expressions',
    panelTitle: 'Vocabulaire',
    items: [
      // ---------- Débutant ----------
      { lv: 1, k: SYN, s: 'Ce gâteau est délicieux.', q: 'Synonyme de « délicieux » ?', a: 'savoureux', d: ['amer', 'fade', 'immense'], e: 'Délicieux et savoureux veulent dire « très bon au goût ».' },
      { lv: 1, k: SYN, s: 'Il est très content.', q: 'Synonyme de « content » ?', a: 'heureux', d: ['triste', 'fâché', 'fatigué'], e: 'Content et heureux expriment la joie.' },
      { lv: 1, k: SYN, s: 'Elle a commencé ses devoirs.', q: 'Synonyme de « commencer » ?', a: 'débuter', d: ['terminer', 'oublier', 'arrêter'], e: 'Commencer = débuter. Terminer est son contraire.' },
      { lv: 1, k: ANT, s: 'Cette rue est étroite.', q: 'Contraire de « étroite » ?', a: 'large', d: ['longue', 'petite', 'mince'], e: 'Étroit (peu de largeur) s’oppose à large.' },
      { lv: 1, k: ANT, s: 'Le magasin est ouvert.', q: 'Contraire de « ouvert » ?', a: 'fermé', d: ['vide', 'plein', 'grand'], e: 'Ouvert s’oppose à fermé.' },
      { lv: 1, k: ANT, s: 'Il est arrivé en avance.', q: 'Contraire de « en avance » ?', a: 'en retard', d: ['à l’heure', 'tôt', 'vite'], e: 'En avance s’oppose à en retard.' },
      { lv: 1, k: FAM, s: 'Mot de la famille de « dent » ?', q: 'Choisis le bon mot', a: 'dentiste', d: ['danse', 'dans', 'dindon'], e: 'Dentiste contient le radical dent- : il appartient à la même famille.' },
      { lv: 1, k: FAM, s: 'Mot de la famille de « terre » ?', q: 'Choisis le bon mot', a: 'enterrer', d: ['tirer', 'tête', 'tard'], e: 'En-terr-er contient le radical terr- de terre.' },
      { lv: 1, k: SENS, s: 'Le boulanger fabrique du ___.', a: 'pain', d: ['pin', 'peint', 'pein'], e: 'Le boulanger fait le pain. Pin = arbre, peint = verbe peindre.' },
      { lv: 1, k: SENS, s: 'On range les livres dans une ___.', a: 'bibliothèque', d: ['librairie', 'boulangerie', 'pharmacie'], e: 'Une bibliothèque est un meuble ou un lieu où l’on range / prête des livres. La librairie les vend.' },
      { lv: 1, k: PREF, s: 'Le contraire de « possible » est…', q: 'Choisis le bon mot', a: 'impossible', d: ['inpossible', 'dépossible', 'malpossible'], e: 'Le préfixe in- devient im- devant m, b et p : impossible.' },
      { lv: 1, k: PREF, s: 'Le contraire de « faire » est…', q: 'Choisis le bon mot', a: 'défaire', d: ['refaire', 'malfaire', 'infaire'], e: 'Le préfixe dé- exprime le contraire : faire → défaire.' },
      // ---------- Intermédiaire ----------
      { lv: 2, k: SYN, s: 'Il a une peur intense des araignées.', q: 'Synonyme de « peur » ?', a: 'crainte', d: ['colère', 'joie', 'envie'], e: 'Peur et crainte expriment le même sentiment.' },
      { lv: 2, k: SYN, s: 'Il faut éviter ce danger.', q: 'Synonyme de « éviter » ?', a: 'esquiver', d: ['chercher', 'affronter', 'provoquer'], e: 'Éviter = esquiver, échapper à quelque chose.' },
      { lv: 2, k: ANT, s: 'C’est un exercice facile.', q: 'Contraire de « facile » ?', a: 'difficile', d: ['simple', 'aisé', 'rapide'], e: 'Facile s’oppose à difficile. Simple et aisé sont des synonymes.' },
      { lv: 2, k: ANT, s: 'Il a refusé l’invitation.', q: 'Contraire de « refuser » ?', a: 'accepter', d: ['rejeter', 'décliner', 'oublier'], e: 'Refuser s’oppose à accepter. Rejeter et décliner sont des synonymes.' },
      { lv: 2, k: PREF, s: 'Le suffixe de « jardinier » indique…', q: 'Choisis le bon sens', a: 'un métier', d: ['un lieu', 'un petit objet', 'le contraire'], e: 'Le suffixe -ier indique souvent un métier : jardinier, pâtissier, policier.' },
      { lv: 2, k: PREF, s: 'Le suffixe de « maisonnette » indique…', q: 'Choisis le bon sens', a: 'la petitesse', d: ['un métier', 'une action', 'le contraire'], e: 'Le suffixe -ette est un diminutif : une petite maison.' },
      { lv: 2, k: PREF, s: 'Le préfixe « re- » dans « relire » signifie…', q: 'Choisis le bon sens', a: 'de nouveau', d: ['le contraire', 'avant', 'mal'], e: 'Re- marque la répétition : relire = lire de nouveau.' },
      { lv: 2, k: EXPR, s: '« Avoir la tête dans les nuages » signifie…', q: 'Choisis le bon sens', a: 'être distrait', d: ['avoir peur', 'être en colère', 'avoir faim'], e: 'Avoir la tête dans les nuages : rêver, être distrait.' },
      { lv: 2, k: EXPR, s: '« Poser un lapin » signifie…', q: 'Choisis le bon sens', a: 'ne pas venir', d: ['mentir', 'courir vite', 'se cacher'], e: 'Poser un lapin à quelqu’un : ne pas venir au rendez-vous.' },
      { lv: 2, k: EXPR, s: '« Coûter les yeux de la tête » signifie…', q: 'Choisis le bon sens', a: 'coûter très cher', d: ['faire mal', 'être gratuit', 'être fragile'], e: 'Coûter les yeux de la tête : coûter très cher.' },
      { lv: 2, k: SENS, s: 'Un herbivore se nourrit de…', q: 'Choisis le bon mot', a: 'plantes', d: ['viande', 'poissons', 'insectes'], e: 'Herbi- (herbe) + -vore (qui mange) : il mange des plantes.' },
      { lv: 2, k: FAM, s: 'Quel mot n’est PAS de la famille de « lait » ?', q: 'Choisis l’intrus', a: 'laid', d: ['laitier', 'laitage', 'allaiter'], e: 'Laid (pas beau) n’a rien à voir avec le lait : c’est un homophone.' },
      // ---------- Avancé ----------
      { lv: 3, k: PAR, s: 'Le témoin a fait une ___ au tribunal.', a: 'déposition', d: ['disposition', 'décomposition', 'supposition'], e: 'Une déposition est une déclaration faite devant la justice.' },
      { lv: 3, k: PAR, s: 'Il faut ___ ce champ avant l’hiver.', a: 'labourer', d: ['labeurer', 'laboure', 'laborer'], e: 'Labourer : retourner la terre avec une charrue.' },
      { lv: 3, k: PAR, s: 'Le bateau a fait ___ en Bretagne.', a: 'escale', d: ['escalier', 'écale', 'escalade'], e: 'Une escale est un arrêt d’un bateau ou d’un avion.' },
      { lv: 3, k: PAR, s: 'Il a fait une ___ pour sauver son ami.', a: 'prouesse', d: ['promesse', 'paresse', 'prouvesse'], e: 'Une prouesse est un acte de courage ou un exploit.' },
      { lv: 3, k: SYN, s: 'Son discours était éloquent.', q: 'Synonyme de « éloquent » ?', a: 'convaincant', d: ['ennuyeux', 'bref', 'confus'], e: 'Éloquent : qui parle bien et persuade.' },
      { lv: 3, k: SYN, s: 'Il a une attitude arrogante.', q: 'Synonyme de « arrogant » ?', a: 'hautain', d: ['timide', 'modeste', 'poli'], e: 'Arrogant = hautain, méprisant. Modeste est son contraire.' },
      { lv: 3, k: ANT, s: 'C’est un phénomène éphémère.', q: 'Contraire de « éphémère » ?', a: 'durable', d: ['bref', 'passager', 'rapide'], e: 'Éphémère (qui dure peu) s’oppose à durable.' },
      { lv: 3, k: ANT, s: 'Il est très prodigue.', q: 'Contraire de « prodigue » ?', a: 'avare', d: ['généreux', 'dépensier', 'riche'], e: 'Prodigue (qui dépense sans compter) s’oppose à avare.' },
      { lv: 3, k: SENS, s: 'Une personne « altruiste » est…', q: 'Choisis le bon sens', a: 'généreuse', d: ['égoïste', 'paresseuse', 'bavarde'], e: 'Altruiste : qui pense aux autres (du latin alter, « l’autre »).' },
      { lv: 3, k: SENS, s: 'Un texte « polémique » …', q: 'Choisis le bon sens', a: 'critique', d: ['décrit', 'raconte', 'explique'], e: 'Polémique : qui attaque, critique, provoque le débat.' },
      { lv: 3, k: EXPR, s: '« Tomber des nues » signifie…', q: 'Choisis le bon sens', a: 'être très surpris', d: ['tomber malade', 'avoir de la chance', 'se tromper'], e: 'Tomber des nues : être stupéfait, très surpris.' },
      { lv: 3, k: EXPR, s: '« Avoir du pain sur la planche » signifie…', q: 'Choisis le bon sens', a: 'avoir du travail', d: ['avoir faim', 'être riche', 'cuisiner'], e: 'Avoir du pain sur la planche : avoir beaucoup de travail à faire.' },
      // ---------- Expert ----------
      { lv: 4, k: PAR, s: 'Le juge a prononcé l’___ de l’accusé.', a: 'acquittement', d: ['acquiescement', 'accomplissement', 'aquittement'], e: 'Acquittement : décision qui déclare l’accusé non coupable. Acquiescement = accord.' },
      { lv: 4, k: PAR, s: 'Il faut ___ les crédits pour ce projet.', a: 'allouer', d: ['allouée', 'louer', 'alluer'], e: 'Allouer : attribuer (une somme, une ressource).' },
      { lv: 4, k: PAR, s: 'L’___ de ces deux pays a duré dix ans.', a: 'alliance', d: ['allégeance', 'alliage', 'allusion'], e: 'Une alliance est une union. Un alliage est un mélange de métaux ; une allusion, un sous-entendu.' },
      { lv: 4, k: PAR, s: 'Cette maison est ___ par ses habitants.', a: 'habitée', d: ['habituée', 'habilitée', 'abîtée'], e: 'Habiter → habitée. Habituée = qui a pris une habitude.' },
      { lv: 4, k: SENS, s: 'Un propos « laconique » est…', q: 'Choisis le bon sens', a: 'très bref', d: ['très drôle', 'mensonger', 'très long'], e: 'Laconique : qui s’exprime en peu de mots (comme les habitants de Laconie).' },
      { lv: 4, k: SENS, s: 'Une décision « irrévocable » …', q: 'Choisis le bon sens', a: 'est définitive', d: ['est injuste', 'est rapide', 'est secrète'], e: 'Irrévocable : sur laquelle on ne peut pas revenir (ir- = contraire, révoquer).' },
      { lv: 4, k: SENS, s: 'Un comportement « obséquieux » est…', q: 'Choisis le bon sens', a: 'trop poli', d: ['agressif', 'négligent', 'timide'], e: 'Obséquieux : poli et empressé à l’excès, au point d’en être servile.' },
      { lv: 4, k: SENS, s: 'Une « sinécure » est…', q: 'Choisis le bon sens', a: 'un travail facile', d: ['une maladie', 'une plainte', 'un remède'], e: 'Sinécure : emploi où l’on est payé sans avoir grand-chose à faire.' },
      { lv: 4, k: SYN, s: 'Ses paroles étaient fallacieuses.', q: 'Synonyme de « fallacieux » ?', a: 'trompeur', d: ['sincère', 'ennuyeux', 'violent'], e: 'Fallacieux : qui cherche à tromper.' },
      { lv: 4, k: ANT, s: 'Il est d’un naturel pusillanime.', q: 'Contraire de « pusillanime » ?', a: 'courageux', d: ['peureux', 'craintif', 'timoré'], e: 'Pusillanime (qui manque de courage) s’oppose à courageux.' },
      { lv: 4, k: EXPR, s: '« Être au pied du mur » signifie…', q: 'Choisis le bon sens', a: 'devoir agir', d: ['être fatigué', 'être perdu', 'être puni'], e: 'Être au pied du mur : ne plus pouvoir reculer, être obligé d’agir.' },
      { lv: 4, k: EXPR, s: '« Une victoire à la Pyrrhus » est…', q: 'Choisis le bon sens', a: 'trop coûteuse', d: ['très facile', 'inattendue', 'injuste'], e: 'Victoire obtenue au prix de si lourdes pertes qu’elle ressemble à une défaite.' }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
