/*
 * M Chute Libre — thème « Grammaire » (français) : natures et fonctions des mots.
 */
(function (root) {
  'use strict';
  var VB = root.VB;
  var NAT = 'Nature des mots';
  var FCT = 'Fonction dans la phrase';
  var TPS = 'Temps et modes';
  function nat(w) { return 'Nature de « ' + w + ' » ?'; }
  function fct(w) { return 'Fonction de « ' + w + ' » ?'; }

  VB.QuizTheme.register({
    id: 'fr-grammaire', lang: 'fr', order: 3,
    label: 'Grammaire', description: 'Natures et fonctions des mots',
    panelTitle: 'Analyse',
    items: [
      // ---------- Débutant ----------
      { lv: 1, k: NAT, s: 'Le chat dort sur le canapé.', q: nat('chat'), a: 'nom', d: ['verbe', 'adjectif', 'adverbe'], e: 'Chat désigne un animal et peut être précédé d’un déterminant (le chat) : c’est un nom.' },
      { lv: 1, k: NAT, s: 'Le chat dort sur le canapé.', q: nat('dort'), a: 'verbe', d: ['nom', 'adjectif', 'préposition'], e: 'Dort se conjugue (je dors, il dormait) : c’est un verbe.' },
      { lv: 1, k: NAT, s: 'Elle a une jolie voiture.', q: nat('jolie'), a: 'adjectif', d: ['nom', 'adverbe', 'verbe'], e: 'Jolie précise le nom voiture et s’accorde avec lui : c’est un adjectif.' },
      { lv: 1, k: NAT, s: 'Il court très vite.', q: nat('vite'), a: 'adverbe', d: ['adjectif', 'verbe', 'nom'], e: 'Vite modifie le verbe courir et est invariable : c’est un adverbe.' },
      { lv: 1, k: NAT, s: 'Les oiseaux chantent.', q: nat('Les'), a: 'déterminant', d: ['pronom', 'nom', 'adjectif'], e: 'Les est placé devant le nom oiseaux : c’est un déterminant (article défini).' },
      { lv: 1, k: NAT, s: 'Je les regarde.', q: nat('les'), a: 'pronom', d: ['déterminant', 'nom', 'adverbe'], e: 'Ici les est devant un verbe et remplace un nom : c’est un pronom.' },
      { lv: 1, k: NAT, s: 'Il pleut, mais il fait chaud.', q: nat('mais'), a: 'conjonction', d: ['adverbe', 'préposition', 'pronom'], e: 'Mais relie deux propositions : conjonction de coordination (mais, ou, et, donc, or, ni, car).' },
      { lv: 1, k: NAT, s: 'Le livre est sur la table.', q: nat('sur'), a: 'préposition', d: ['adverbe', 'conjonction', 'déterminant'], e: 'Sur introduit le groupe « la table » : c’est une préposition.' },
      { lv: 1, k: FCT, s: 'Marie mange une pomme.', q: fct('Marie'), a: 'sujet', d: ['COD', 'COI', 'attribut du sujet'], e: 'Qui est-ce qui mange ? Marie : c’est le sujet du verbe.' },
      { lv: 1, k: FCT, s: 'Marie mange une pomme.', q: fct('une pomme'), a: 'COD', d: ['sujet', 'COI', 'CC de lieu'], e: 'Marie mange quoi ? une pomme : complément d’objet direct (sans préposition).' },
      { lv: 1, k: FCT, s: 'Nous jouons dans le jardin.', q: fct('dans le jardin'), a: 'CC de lieu', d: ['COD', 'CC de temps', 'sujet'], e: 'Où jouons-nous ? dans le jardin : complément circonstanciel de lieu.' },
      { lv: 1, k: FCT, s: 'Demain, nous partirons.', q: fct('Demain'), a: 'CC de temps', d: ['CC de lieu', 'sujet', 'COD'], e: 'Quand partirons-nous ? demain : complément circonstanciel de temps.' },
      // ---------- Intermédiaire ----------
      { lv: 2, k: FCT, s: 'Il parle à son voisin.', q: fct('à son voisin'), a: 'COI', d: ['COD', 'CC de lieu', 'sujet'], e: 'Il parle à qui ? à son voisin : complément d’objet indirect (introduit par une préposition).' },
      { lv: 2, k: FCT, s: 'Ma sœur est médecin.', q: fct('médecin'), a: 'attribut du sujet', d: ['COD', 'épithète', 'sujet'], e: 'Après le verbe être, médecin donne une qualité au sujet : attribut du sujet.' },
      { lv: 2, k: FCT, s: 'Le ciel semble gris.', q: fct('gris'), a: 'attribut du sujet', d: ['épithète', 'COD', 'apposition'], e: 'Sembler est un verbe d’état : gris est attribut du sujet « ciel ».' },
      { lv: 2, k: FCT, s: 'Un petit chien aboie.', q: fct('petit'), a: 'épithète', d: ['attribut du sujet', 'COD', 'apposition'], e: 'Petit est placé à côté du nom, sans verbe : adjectif épithète.' },
      { lv: 2, k: FCT, s: 'La maison de mon oncle est grande.', q: fct('de mon oncle'), a: 'complément du nom', d: ['COI', 'CC de lieu', 'sujet'], e: 'De mon oncle complète le nom maison : complément du nom.' },
      { lv: 2, k: FCT, s: 'Il travaille avec soin.', q: fct('avec soin'), a: 'CC de manière', d: ['CC de lieu', 'COI', 'COD'], e: 'Comment travaille-t-il ? avec soin : complément circonstanciel de manière.' },
      { lv: 2, k: NAT, s: 'Cette maison est ancienne.', q: nat('Cette'), a: 'dét. démonstratif', d: ['dét. possessif', 'pronom', 'article défini'], e: 'Cette montre la maison : déterminant démonstratif (ce, cet, cette, ces).' },
      { lv: 2, k: NAT, s: 'Prends ton manteau.', q: nat('ton'), a: 'dét. possessif', d: ['dét. démonstratif', 'pronom', 'article'], e: 'Ton indique à qui est le manteau : déterminant possessif.' },
      { lv: 2, k: NAT, s: 'Celui-ci est plus rapide.', q: nat('Celui-ci'), a: 'pronom', d: ['déterminant', 'nom', 'adverbe'], e: 'Celui-ci remplace un nom : pronom démonstratif.' },
      { lv: 2, k: TPS, s: 'Nous partirons demain.', q: 'Temps de « partirons » ?', a: 'futur simple', d: ['conditionnel', 'imparfait', 'passé simple'], e: 'Terminaison -ons après le radical partir- : futur simple de l’indicatif.' },
      { lv: 2, k: TPS, s: 'Il faisait beau.', q: 'Temps de « faisait » ?', a: 'imparfait', d: ['passé simple', 'présent', 'conditionnel'], e: 'Terminaison -ait sur le radical fais- : imparfait de l’indicatif.' },
      { lv: 2, k: TPS, s: 'Range ta chambre !', q: 'Mode de « range » ?', a: 'impératif', d: ['indicatif', 'subjonctif', 'infinitif'], e: 'Un ordre sans sujet exprimé : mode impératif.' },
      // ---------- Avancé ----------
      { lv: 3, k: FCT, s: 'La souris a été attrapée par le chat.', q: fct('par le chat'), a: 'complément d’agent', d: ['COI', 'CC de lieu', 'sujet'], e: 'Phrase passive : celui qui fait l’action (le chat) est le complément d’agent.' },
      { lv: 3, k: FCT, s: 'Paris, capitale de la France, attire les touristes.', q: fct('capitale de la France'), a: 'apposition', d: ['épithète', 'attribut du sujet', 'complément du nom'], e: 'Groupe séparé par des virgules qui apporte une précision sur Paris : apposition.' },
      { lv: 3, k: FCT, s: 'Il est parti à cause de la pluie.', q: fct('à cause de la pluie'), a: 'CC de cause', d: ['CC de but', 'COI', 'CC de manière'], e: 'Pourquoi est-il parti ? à cause de la pluie : complément circonstanciel de cause.' },
      { lv: 3, k: FCT, s: 'Il s’entraîne pour gagner.', q: fct('pour gagner'), a: 'CC de but', d: ['CC de cause', 'COD', 'COI'], e: 'Dans quel but ? pour gagner : complément circonstanciel de but.' },
      { lv: 3, k: FCT, s: 'Je lui ai offert un livre.', q: fct('lui'), a: 'COI', d: ['COD', 'sujet', 'CC de lieu'], e: 'J’ai offert un livre à qui ? à lui → lui est complément d’objet indirect (on dit aussi COS).' },
      { lv: 3, k: NAT, s: 'Le film que j’ai vu était drôle.', q: nat('que'), a: 'pronom relatif', d: ['conjonction', 'pronom personnel', 'adverbe'], e: 'Que reprend « le film » et introduit une proposition relative : pronom relatif.' },
      { lv: 3, k: NAT, s: 'Je pense que tu as raison.', q: nat('que'), a: 'conjonction', d: ['pronom relatif', 'adverbe', 'préposition'], e: 'Ici que ne remplace aucun nom : conjonction de subordination.' },
      { lv: 3, k: NAT, s: 'Il ne viendra jamais.', q: nat('jamais'), a: 'adverbe', d: ['pronom', 'conjonction', 'adjectif'], e: 'Jamais modifie le verbe (négation) et est invariable : adverbe.' },
      { lv: 3, k: TPS, s: 'Il fallut partir.', q: 'Temps de « fallut » ?', a: 'passé simple', d: ['imparfait', 'passé composé', 'présent'], e: 'Falloir au passé simple : il fallut.' },
      { lv: 3, k: TPS, s: 'Il faut que tu viennes.', q: 'Mode de « viennes » ?', a: 'subjonctif', d: ['indicatif', 'impératif', 'conditionnel'], e: 'Après « il faut que », on emploie le subjonctif.' },
      { lv: 3, k: TPS, s: 'Si j’avais le temps, je voyagerais.', q: 'Mode de « voyagerais » ?', a: 'conditionnel', d: ['futur simple', 'imparfait', 'subjonctif'], e: 'Si + imparfait, conditionnel présent dans la principale : je voyagerais.' },
      { lv: 3, k: 'Voix active / passive', s: 'Le gâteau est mangé par les enfants.', q: 'Voix de la phrase ?', a: 'voix passive', d: ['voix active', 'voix pronominale', 'forme impersonnelle'], e: 'Le sujet subit l’action (être + participe passé + complément d’agent) : voix passive.' },
      // ---------- Expert ----------
      { lv: 4, k: FCT, s: 'On l’a élu président.', q: fct('président'), a: 'attribut du COD', d: ['attribut du sujet', 'COD', 'apposition'], e: 'Président qualifie le COD « l’ » à travers le verbe élire : attribut du COD.' },
      { lv: 4, k: FCT, s: 'Je le trouve courageux.', q: fct('courageux'), a: 'attribut du COD', d: ['épithète', 'attribut du sujet', 'COD'], e: 'Courageux qualifie « le » (COD) à travers le verbe trouver : attribut du COD.' },
      { lv: 4, k: FCT, s: 'Il fait froid.', q: fct('il'), a: 'sujet apparent', d: ['sujet réel', 'COD', 'attribut du sujet'], e: 'Tournure impersonnelle : il ne représente rien, c’est un sujet apparent (grammatical).' },
      { lv: 4, k: FCT, s: 'Il manque trois élèves.', q: fct('trois élèves'), a: 'sujet réel', d: ['COD', 'sujet apparent', 'COI'], e: 'Ce sont les élèves qui manquent : sujet réel d’une tournure impersonnelle.' },
      { lv: 4, k: FCT, s: 'Furieux, il claqua la porte.', q: fct('Furieux'), a: 'apposition', d: ['COD', 'attribut du sujet', 'CC de manière'], e: 'Adjectif détaché par une virgule qui se rapporte à « il » : apposition (épithète détachée).' },
      { lv: 4, k: FCT, s: 'Il est plus grand que son frère.', q: fct('que son frère'), a: 'compl. du comparatif', d: ['COD', 'complément du nom', 'CC de cause'], e: 'Introduit par que après « plus grand » : complément du comparatif.' },
      { lv: 4, k: NAT, s: 'Voici le livre dont je rêvais.', q: nat('dont'), a: 'pronom relatif', d: ['conjonction', 'préposition', 'adverbe'], e: 'Dont reprend « le livre » (rêver de quelque chose) : pronom relatif.' },
      { lv: 4, k: NAT, s: 'Quoiqu’il soit tard, il travaille.', q: nat('Quoiqu’'), a: 'conjonction', d: ['pronom relatif', 'adverbe', 'préposition'], e: 'Quoique (= bien que) introduit une subordonnée de concession : conjonction de subordination.' },
      { lv: 4, k: NAT, s: 'J’en veux encore.', q: nat('en'), a: 'pronom', d: ['préposition', 'adverbe', 'déterminant'], e: 'En est placé devant le verbe et remplace « de cela » : pronom (adverbial).' },
      { lv: 4, k: TPS, s: 'Quand il eut fini, il sortit.', q: 'Temps de « eut fini » ?', a: 'passé antérieur', d: ['plus-que-parfait', 'passé composé', 'passé simple'], e: 'Auxiliaire au passé simple + participe passé : passé antérieur.' },
      { lv: 4, k: TPS, s: 'Bien qu’il eût compris, il se tut.', q: 'Temps de « eût compris » ?', a: 'subj. plus-que-parf.', d: ['passé antérieur', 'subj. passé', 'cond. passé'], e: 'Auxiliaire au subjonctif imparfait (eût, avec accent) + participe : subjonctif plus-que-parfait.' },
      { lv: 4, k: TPS, s: 'Il souhaitait qu’elle vînt.', q: 'Temps de « vînt » ?', a: 'subj. imparfait', d: ['passé simple', 'subj. présent', 'imparfait'], e: 'Accent circonflexe sur le î : subjonctif imparfait (le passé simple serait « vint »).' }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
